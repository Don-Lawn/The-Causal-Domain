// p-RegistryTest2.js
console.log ("Loading RegistryTest2");
import { Registry } from "./p-Registry.js";
import { SmartFactory } from "./p-SmartFactory.js";

await Registry.initialise();

let ps = Registry.ResolveMetadata("God");


let sfThing = new SmartFactory();
let bruce = await sfThing.MakeGodThing("Bruce", "Thing.God",  null);

console.log("bruce", bruce);
console.log("colin", colin);
console.log("Finished LoadingRegistryTest2");