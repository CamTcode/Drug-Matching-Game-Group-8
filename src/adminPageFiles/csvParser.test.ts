import { describe, it, expect, vi, beforeEach } from 'vitest';
import { uploadMultiColumnCsv } from './csvParser';
import { supabase } from '../supabaseClient';

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

type FromReturn = ReturnType<typeof supabase.from>;

function makeCsv(content: string) {
  return new File([content], 'test.csv', { type: 'text/csv' });
}

const VALID_CSV = `Generic Name,Receptor or pathway targeted,Trade Name,Disease Treated
Atorvastatin,HMG-CoA reductase,Lipitor,Hyperlipidemia`;

describe('uploadMultiColumnCsv', () => {
  let onStatus: (msg: string) => void;

  beforeEach(() => {
    vi.clearAllMocks();
    onStatus = vi.fn<(msg: string) => void>();
  });

  it('reports CSV formatting errors', async () => {
    const badCsv = makeCsv('Generic Name,Trade Name\n"Unclosed,Lipitor');
    uploadMultiColumnCsv(badCsv, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(expect.stringContaining('CSV Error on row'));
    });
  });

  it('reports file read errors', async () => {
    const readAsTextMock = vi.fn(function (this: FileReader) {
      Object.defineProperty(this, 'error', { value: new Error('Disk read error') });
      this.onerror?.(new ProgressEvent('error') as ProgressEvent<FileReader>);
    });

    vi.stubGlobal(
      'FileReader',
      vi.fn(function () {
        return { readAsText: readAsTextMock };
      })
    );

    uploadMultiColumnCsv(makeCsv(VALID_CSV), onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith('Failed to read file: Disk read error');
    });

    vi.unstubAllGlobals();
  });

  it('stops when any required column is blank', async () => {
    const missingFieldCsv = makeCsv(
      `Generic Name,Receptor or pathway targeted,Trade Name,Disease Treated
Atorvastatin,HMG-CoA reductase,,Hyperlipidemia`
    );

    uploadMultiColumnCsv(missingFieldCsv, onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Missing required fields in CSV. Please fill all columns.'
      );
    });
  });

  it('handles database error on temp_drug', async () => {
    vi.mocked(supabase.from).mockReturnValue({
      insert: () => ({
        select: () => ({
          single: async () => ({ data: null, error: { message: 'Drug error' } }),
        }),
      }),
    } as unknown as FromReturn);

    uploadMultiColumnCsv(makeCsv(VALID_CSV), onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith('Failed on "Atorvastatin": Drug error');
    });
  });

  it('handles database error on temp_trade_name', async () => {
    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: '123' }, error: null }),
            }),
          }),
        } as unknown as FromReturn;
      }
      return {
        insert: async () => ({ error: { message: 'Trade error' } }),
      } as unknown as FromReturn;
    });

    uploadMultiColumnCsv(makeCsv(VALID_CSV), onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Saved Atorvastatin, but failed trade_name: Trade error'
      );
    });
  });

  it('handles database error on temp_disease_use', async () => {
    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: '123' }, error: null }),
            }),
          }),
        } as unknown as FromReturn;
      }
      return {
        insert: async () => ({
          error: table === 'temp_disease_use' ? { message: 'Disease error' } : null,
        }),
      } as unknown as FromReturn;
    });

    uploadMultiColumnCsv(makeCsv(VALID_CSV), onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith(
        'Saved Atorvastatin, but failed disease_use: Disease error'
      );
    });
  });

  it('imports valid CSV rows into all 3 tables', async () => {
    vi.mocked(supabase.from).mockImplementation((table: string) => {
      if (table === 'temp_drug') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: '123' }, error: null }),
            }),
          }),
        } as unknown as FromReturn;
      }
      return {
        insert: async () => ({ error: null }),
      } as unknown as FromReturn;
    });

    uploadMultiColumnCsv(makeCsv(VALID_CSV), onStatus);

    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith('Successfully imported 1 drugs!');
    });
  });
});
