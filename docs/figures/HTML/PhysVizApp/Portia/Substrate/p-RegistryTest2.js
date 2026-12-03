// p-RegistryTest2.js
console.log ("Loading RegistryTest2");
import { Registry } from "./p-Registry.js";
import { SmartFactory } from "./p-SmartFactory.js";

await Registry.initialise();

let sfThing = new SmartFactory();
let bruce = await sfThing.MakeGodThing("Bruce", "GodThing", null);
let colin = await sfThing.build("Collection", null);

console.log("bruce", bruce);
console.log("colin", colin);
console.log("Finished LoadingRegistryTest2");