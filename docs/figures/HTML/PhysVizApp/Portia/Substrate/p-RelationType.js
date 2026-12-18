// p-RelationType.js
console.log("Loading RelationType");
import { PropertySet } from "./p-PropertySet.js";
import { SmartFactory } from "./p-SmartFactory.js";
import { Registry } from "./p-Registry.js";

export class RelationType extends PropertySet {
    constructor (name) {
        super(name);
        this.tree["roleTypes"] = {}; // Map of allowed/known roles for this relType.
    }

    addRole (forwardRole, reverseRole,minOccurs, maxOccurs) {
        let newRole = {forwardRole: forwardRole, reverseRole: reverseRole, minOccurs: minOccurs, maxOccurs: maxOccurs};
        this.tree["roleTypes"][forwardRole] = newRole;
    };
    
    removeRole (forwardRole) {
        let role = this.tree["roleTypes"][forwardRole];
        if (role) 
            delete this.tree["roleTypes"][role.forwardRole];
    }
}


export class RelationInstance {
    constructor (relationType   ) {
        this.relationType = relationType;
        this.mapToRoles = new Map(); // Map of allowed/known arcs for this relation instance.
        this.arcsById = new Map(); // Map of arcs by id for this relation instance.
    }

    addArc (role, arc) {
        // get the map of arcs having this role.
        let roleMap = this.mapToRoles.get(role);
        // if it doesn't exist, create it.
        if (!roleMap) {
            roleMap = new Map();
            this.mapToRoles.set(role, roleMap); // remember it in arcRoles so we can find it again
        }

        // add this arc to that map.
        this.arcsById.set(arc.id, arc);
        roleMap.set(arc.id, arc);
    }

    removeArc (role,arcId) {
        let roleMap = this.mapToRoles.get(role);
        let arc = roleMap ? roleMap.get(arcId) : null;
        if (arc) {
            roleMap.delete(arcId);
            this.arcsById.delete(arcId);
        }
    }
}



let sf = SmartFactory.getMe();        // this will force creation of smartFactory singleton.
let reg =  Registry.getMe();
let roleName='z';

let evtType = await SmartFactory.getThing("noname", "Event");
evtType.addRole("instigator", "event", 0, -1);
evtType.addRole("reporter", "event", 1, 1);
let rel = new RelationInstance(evtType);
let arc1 = {id: "arc1", role: "instigator"};
rel.addArc("instigator", arc1);
let arc2 = {id: "arc2", role: "reporter"};
rel.addArc("reporter", arc2);



