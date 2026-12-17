console.log("Loading JsonFile");
// ---------------------------------------------------------------------------
// JsonFile
//
// Utility methods for loading and parsing JSON files.
//
// Responsibilities:
//
//     - Load JSON text.
//     - Parse JSON.
//
// Does NOT:
//
//     - Understand Metadata.
//     - Understand PropertySets.
//     - Validate contents.
//
// ---------------------------------------------------------------------------
import{ File }  from "./p-File.js";

export  class JsonFile extends File
{
    constructor (filename) {
        super(filename);
    }

    applyTemplateSubstitutions(text, substitutions = {}) {
        for (const [key, value] of Object.entries(substitutions)) {
            text = text.replaceAll("%" + key + "%", () => String(value));
        }
        return text;
    }


    serialise( object ) {
        return JSON.stringify(object, null, 4);
    }

    deserialise( jsonText ) {
        return JSON.parse(jsonText);
    }
}