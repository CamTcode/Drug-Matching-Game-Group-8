import { describe, it, expect, vi, beforeEach } from 'vitest';
import Papa from 'papaparse';
import { uploadMultiColumnCsv } from './csvParser';
import { supabase } from './supabaseClient';

// Mock PapaParse and Supabase so tests run fast and never touch the real database
vi.mock('papaparse', () => ({
  default: {
    parse: vi.fn(),
  },
}));

vi.mock('./supabaseClient', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('uploadMultiColumnCsv', () => {
  const mockFile = new File(['dummy'], 'test.csv', { type: 'text/csv' });
  let onStatus: (message: string) => void;

  beforeEach(() => {
    vi.clearAllMocks();
    onStatus = vi.fn<(message: string) => void>();
  });

  // Helper to simulate Papa.parse triggering `complete` or `error`
  function mockPapaComplete(results: { data: Record<string, string>[]; errors: any[] }) {
    vi.mocked(Papa.parse).mockImplementation((_file: any, config: any) => {
      // Also exercise transformHeader to cover that function line
      expect(config.transformHeader('  Generic Name  ')).toBe('generic name');
      config.complete(results);
      return {} as any;
    });
  }

  it('handles file read error from PapaParse', () => {
    vi.mocked(Papa.parse).mockImplementation((_file: any, config: any) => {
      config.error({ message: 'Corrupt file' });
      return {} as any;
    });

    uploadMultiColumnCsv(mockFile, onStatus);

    expect(onStatus).toHaveBeenCalledWith('Parsing CSV...');
    expect(onStatus).toHaveBeenCalledWith('Failed to read file: Corrupt file');
  });

  it('handles CSV row parsing errors', () => {
    mockPapaComplete({
      data: [],
      errors: [{ row: 2, message: 'Too many fields' }],
    });

    uploadMultiColumnCsv(mockFile, onStatus);

    expect(onStatus).toHaveBeenCalledWith('CSV Error on row 2: Too many fields');
  });

  it('stops and reports error when required fields are missing', async () => {
    mockPapaComplete({
      data: [
        {
          'generic name': 'Atorvastatin',
          'receptor or pathway targeted': 'HMG-CoA reductase',
          'trade name': '', // Missing field
          'disease treated': 'Hyperlipidemia',
        },
      ],
      errors: [],
    });

    uploadMultiColumnCsv(mockFile, onStatus);
    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Missing required fields in CSV. Please fill all columns.'
      );
    });
  });

  it('handles Supabase error when inserting into temp_drug', async () => {
    mockPapaComplete({
      data: [
        {
          'generic name': 'Atorvastatin',
          'receptor or pathway targeted': 'HMG-CoA reductase',
          'trade name': 'Lipitor',
          'disease treated': 'Hyperlipidemia',
        },
      ],
      errors: [],
    });

    vi.mocked(supabase.from).mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: 'RLS policy violation' },
          }),
        }),
      }),
    } as any);

    uploadMultiColumnCsv(mockFile, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith('Failed on "Atorvastatin": RLS policy violation');
    });
  });

  it('handles Supabase error when inserting into temp_trade_name', async () => {
    mockPapaComplete({
      data: [
        {
          'generic name': 'Atorvastatin',
          'receptor or pathway targeted': 'HMG-CoA reductase',
          'trade name': 'Lipitor',
          'disease treated': 'Hyperlipidemia',
        },
      ],
      errors: [],
    });

    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: { id: 'uuid-123' }, error: null }),
            }),
          }),
        } as any;
      }
      return {
        insert: vi.fn().mockResolvedValue({ error: { message: 'FK constraint error' } }),
      } as any;
    });

    uploadMultiColumnCsv(mockFile, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Saved Atorvastatin, but failed trade_name: FK constraint error'
      );
    });
  });

  it('handles Supabase error when inserting into temp_disease_use', async () => {
    mockPapaComplete({
      data: [
        {
          'generic name': 'Atorvastatin',
          'receptor or pathway targeted': 'HMG-CoA reductase',
          'trade name': 'Lipitor',
          'disease treated': 'Hyperlipidemia',
        },
      ],
      errors: [],
    });

    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: { id: 'uuid-123' }, error: null }),
            }),
          }),
        } as any;
      }
      if (table === 'temp_trade_name') {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        } as any;
      }
      return {
        insert: vi.fn().mockResolvedValue({ error: { message: 'Disease insert error' } }),
      } as any;
    });

    uploadMultiColumnCsv(mockFile, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Saved Atorvastatin, but failed disease_use: Disease insert error'
      );
    });
  });

  it('successfully imports valid rows across all three tables', async () => {
    mockPapaComplete({
      data: [
        {
          'generic name': 'Atorvastatin',
          'receptor or pathway targeted': 'HMG-CoA reductase',
          'trade name': 'Lipitor',
          'disease treated': 'Hyperlipidemia',
        },
      ],
      errors: [],
    });

    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: { id: 'uuid-123' }, error: null }),
            }),
          }),
        } as any;
      }
      return {
        insert: vi.fn().mockResolvedValue({ error: null }),
      } as any;
    });

    uploadMultiColumnCsv(mockFile, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith('Uploaded 1 of 1...');
      expect(onStatus).toHaveBeenCalledWith('Successfully imported 1 drugs!');
    });
  });
});