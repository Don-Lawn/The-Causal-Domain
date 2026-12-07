// p-Registry.js
console.log("Loading Registry");


import { Assert, AssertNotNull } from "./p-assertions.js";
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
            case "JavaScript": {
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

    static resolveFile(ps,language, fileName) {  
        AssertNotNull(language, `Registry.resolveFile: language is null for item '${ps.tree.key}'`);
        AssertNotNull(fileName, `Registry.resolveFile: fileName is null for item '${ps.tree.key}'`); 
        let ps2= new PropertySet();        
        if (language === "json") {    // json is parsed as more metadata, and merged into the existing ps
            ps2=Registry.loadJsonFile(ps.tree.key, fileName);
            ps.rebuildFlat();
            ps2.rebuildFlat();
            ps.merge(ps2);
            return ps;
        } else if (language === "JavaScript") {  // javascript is loaded and an object made from it.
            AssertNotNull(fileName, `Registry.resolveFile: fileName is null for item '${ps.tree.key}'`);
            const file = new JSModule(fileName);
            const myText = file.load();
            return obj;
        }   
    }
       
    static resolveVocab(ps) {
        if (ps.tree.semantic.dehydrated === true ){
            Registry.resolveFile(ps, ps.tree.semantic.language, ps.tree.semantic.file);
            ps.tree.semantic.dehydrated = false;
        }
        if (ps.tree.composition.dehydrated === true) {
            Registry.resolveFile(ps, ps.tree.composition.language, ps.tree.composition.file);
            ps.tree.composition.dehydrated = false;
        }
        if (ps.tree.implementation.dehydrated === true) { 
            Registry.resolveFile(ps,  ps.tree.implementation.language, ps.tree.implementation.file);
            ps.tree.implementation.dehydrated = false;
        }
        ps.rebuildFlat();            
    }
            
}

console.log("Finished loading Registry");