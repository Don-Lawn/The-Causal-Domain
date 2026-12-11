// p-RegistryTest2.js
console.log ("Loading RegistryTest2");
import { Registry } from "./p-Registry.js";
import { SmartFactory } from "./p-SmartFactory.js";


let sfThing = new SmartFactory();
let reg = await sfThing.getThing("Registry", null);
let colin = await sfThing.getThing("God", null);
console.log("reg", reg);
console.log("colin", colin);
console.log("Finished LoadingRegistryTest2");