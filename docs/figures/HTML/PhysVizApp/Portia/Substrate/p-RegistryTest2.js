// p-RegistryTest2.js
console.log ("Loading RegistryTest2");
import { Registry } from "./p-Registry.js";
import { SmartFactory } from "./p-SmartFactory.js";


let sfThing = new SmartFactory();
//let reg = await SmartFactory.getThing("Registry", null);
let colin = await SmartFactory.getThing("God_V2", null);
//console.log("reg", reg);
console.log("colin", colin);
console.log("Finished LoadingRegistryTest2");