import Papa from 'papaparse'; //parser because I'm not writing that
import { supabase } from './supabaseClient';

export function uploadMultiColumnCsv(
  file: File, //file imported
  onStatus: (message: string) => void //updates text so user knows whats happening
) {
  onStatus('Parsing CSV...');

  Papa.parse<Record<string, string>>(file, {
    header: true, 
    skipEmptyLines: true, //skip empty lines
    transformHeader: (header) => header.trim().toLowerCase(), //skip spaces and set all to lowercase
    complete: async (results) => { //async so data can send without freezing
      if (results.errors.length > 0) { //handles errors with number of columns
        onStatus(`CSV Error on row ${results.errors[0].row}: ${results.errors[0].message}`);
        return;
      }

      const rows = results.data; 
      onStatus(`Uploading ${rows.length} drugs to Supabase...`);


      let successCount = 0;
      
      //controls whether it actually effects the database or not
      //false = editing actual database
      //true = testing
      const DRY_RUN = false; 

      for (const row of rows) { 

        //Get info from that columns row. Works 1 drug at a time
        const genericName = row['generic name']?.trim();
        const moa = row['receptor or pathway targeted']?.trim();
        const tradeName = row['trade name']?.trim();
        const diseaseUse = row['disease treated']?.trim();

        //CHANGE LATER -----------------------------------
        //this currently throws an error and prevents anything else from being added,
        //it adds everything before it though, so I want to try and return the partially finished csv back 
        //after searching it for more errors. Because he is going to do a huge data dump of thousands 
        //it would be frustrating to get halfway through the csv just to find out it failed. 
        if (!genericName || !moa || !tradeName || !diseaseUse) {
            onStatus('Missing required fields in CSV. Please fill all columns.');
            return;
        }
        //CHANGE LATER -----------------------------------
        
        //TESTER SECTION ---------------------------------
        if (DRY_RUN){
            console.log('TEST ROW:', {
            drug: { generic_name: genericName, mechanism_of_action: moa },
            trade_name: { name: tradeName },
            disease_use: { description: diseaseUse },
          });
          successCount++;
          onStatus(`[TEST MODE] Parsed ${successCount} of ${rows.length}...`);
          continue; 
        }
        //END TESTER SECTION -----------------------------
        //everything bbelow is skipped if dry run is true

        //Inserting rows for generic name and moa
        const { data: drugData, error: drugError } = await supabase
          .from('temp_drug')
          .insert({ //uses table name and inserts gn and moa
            generic_name: genericName,
            mechanism_of_action: moa,
          })
          .select('id') //get the automatically generated id of it as a single object
          .single();

        if (drugError || !drugData) { //handling supabase blocking the insert
          onStatus(`Failed on "${genericName}": ${drugError?.message}`);
          return;
        }
        
        const drugId = drugData.id; //saving ID so other tables can link to it with fk's

        // Insert into trade name table
        if (tradeName) {
          const { error: tradeError } = await supabase
            .from('temp_trade_name')
            .insert({ //uses table name and inserts trade name
              drug_id: drugId, //links the drugID so it can be used as a fk
              name: tradeName,
            });

          if (tradeError) {
            onStatus(`Saved ${genericName}, but failed trade_name: ${tradeError.message}`);
            return;
          }
        }

        // Insert into disease_use table 
        if (diseaseUse) {
          const { error: diseaseError } = await supabase
            .from('temp_disease_use')
            .insert({ //Identical to trade name
              drug_id: drugId,
              description: diseaseUse,
            });

          if (diseaseError) {
            onStatus(`Saved ${genericName}, but failed disease_use: ${diseaseError.message}`);
            return;
          }
        }

        successCount++; //shows number of successful uploads
        onStatus(`Uploaded ${successCount} of ${rows.length}...`);
      }

      onStatus(`Successfully imported ${successCount} drugs!`);
    },
    error: (err) => { //file errors like a type mismatch or unreadable
      onStatus(`Failed to read file: ${err.message}`);
    },
  });
}
