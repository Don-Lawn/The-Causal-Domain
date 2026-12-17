//p-MetadataChecking.js

import { Registry } from "./p-Registry.js";
import { AssertNotNull, Assert } from "./p-Assertions.js";
import { JsonFile } from "./p-FileJson.js";


function MatchesStart(string, string2) {
    return string.substring(0, string2.length) === string2;
}

export function CheckAllMetadata() {
    let reg= Registry.getMe();
    
    if (!CheckMetadataInitialised(reg)) {
        console.log("Registry not initialised or vocabulary not loaded.  Metadata checking aborted.");
        return;
    }

    for (const [typeName, item] of Object.entries(reg.vocab.tree)) {
        CheckMetadataFor(reg, typeName, item);
    }
};

function EnsureObject(parent, propertyName) {
    if (!parent[propertyName]) {
        parent[propertyName] = {};
        return true;
    }

    return false;
}

export function CheckMetadataFor(typeName) {
    let reg = Registry.getMe();

    if (! MatchesStart(typeName, "Comment")) {
                
        console.log(`entry found for ${typeName} in file "./Metadata/metadata.Registry.vocab.json"`);

        let item = reg._resolveSemanticType(typeName);

        let isDirty=false;
        let isBad = false;
        isDirty ||= EnsureObject(item.tree, "semantic");
        isDirty ||= EnsureObject(item.tree, "composition");
        isDirty ||= EnsureObject(item.tree, "implementation");        
        isDirty ||= EnsureObject(item.tree.composition, "capabilities");
        isDirty ||= EnsureObject(item.tree.implementation, "aspects");

        isBad ||= CheckAnyFilesExist(item.tree.semantic);
        isBad ||= CheckAnyFilesExist(item.tree.composition);
        isBad ||= CheckAnyFilesExist(item.tree.implementation);
    
        if (isDirty) {
            console.log(`Metadata for ${typeName} was updated.`);
            return;
            console.log(item);
            const fileName = "./Metadata/metadata.Registry.vocab.json";
            const file = new JsonFile(fileName);
            const jsonText = file.readText();
            const jsonObject = file.deserialise(jsonText);
            jsonObject[typeName] = item.tree;
            const newJsonText = file.serialise(jsonObject);
            file.writeText(newJsonText);
        }
        if (!isBad)
            reg.ResolveMetadata (typeName, typeName); 

        checkSemantics (item.tree.semantic);
        checkComposition (item.tree.composition);
        checkImplementation (item.tree.implementation);

    } 
}
export function CheckMetadataInitialised(reg) {
    if (!reg){
        console.log("Registry not initialised");
        return false;
    }

    if (!reg.vocab) {
        console.log("Registry vocabulary has not been parsed/loaded");
        return false;
    }
    return true;
}

function checkSemantics (semantic) {
}

function checkComposition (composition) {
    let isDirty = false;
    isDirty ||= EnsureObject(composition, "capabilities");
    return isDirty;
}


function checkImplementation (implementation) {
    let isDirty = false;
    isDirty ||= EnsureObject(implementation, "baseObject");
    isDirty ||= EnsureObject(implementation, "aspects");
    return isDirty;
}

function CheckAnyFilesExist(item) {
    const fileName = item.file;
    if (fileName != null && fileName != undefined) {
        const file = new JsonFile(fileName);
        if (!file.exists()) {
            console.log(`ERROR:  ====>  File does not exist: ${fileName}`);
            return true;
        }
    }
    return false;
}


