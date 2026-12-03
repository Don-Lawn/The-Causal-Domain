// p-Registry.js
console.log("Loading Registry");


import { AssertNotNull } from "./p-assertions.js";
import { JsonFile } from "./p-FileJson.js";
import { PropertySet } from "./p-propertySet.js";
import { JSModule } from "./p-JSModule.js";
import { Index } from "./p-Index.js";

export class Registry {
    constructor() {
        this.initialise()
    }   

    static async initialise() {

        if (Registry.initialised) {
            return;
        }
        Registry.vocabItems = new Index();
        Registry.vocabRaw = await Registry.loadJsonFile("vocab","./Metadata/metadata.registry.vocab.json");
        Registry.vocab = new PropertySet(Registry.vocabRaw);
        Registry.initialised = true;
    }


    static  loadVocabItem(itemKey){
        let item = Registry.vocab.tree[itemKey];
        AssertNotNull(item, `Registry.loadVocabItem - No item found for key: ${itemKey}
            in file "./Metadata/metadata.registry.vocab.json"`);
        const result = new PropertySet(item);        
        return result;
    }

    static  loadVocabItemContents(itemKey){
        let item = Registry.loadVocabItem(itemKey);
        Registry.loadFromFile(itemKey, item.tree.language, item.tree.file);
        return item;
    }


    static async loadFromFile(itemKey, language,fileName) {
        switch (language) {
            case "javascript": {
                const file = new JSModule(fileName);
                const myText = file.load();
                const obj = file.makeObject(myText); 
                Registry.vocabItems.addIndexEntry(itemKey, obj);
                break;
            }
            case "json": {
                return Registry.loadJsonFile(itemKey, fileName);

                }
            default: {
                throw new Error(`Unsupported language in Registry.load: ${language}`);
            }
        }
    }

    static loadJsonFile(itemKey, fileName) {   
        const file = new JsonFile(fileName);
        const myText = file.readText();
        const obj = JSON.parse(myText);
        const ps = new PropertySet(obj);
        Registry.vocabItems.addIndexEntry(itemKey, ps);
        return ps;
    }



}

console.log("Finished loading Registry");