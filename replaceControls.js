const fs = require("fs");

/* -----------------------------------------
   FILE NAMES (same folder)
------------------------------------------ */
const INDEX_FILE = "scrutControl_index.json";
const FULL_FILE  = "scrut_full_responseData.json";
const OUTPUT_FILE = "scrut_full_with_control_names.json";

/* -----------------------------------------
   Load files
------------------------------------------ */
const controlIndex = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8"));
const fullData = JSON.parse(fs.readFileSync(FULL_FILE, "utf8"));

console.log("Loaded controls:", controlIndex.length);
console.log("Loaded documents:", fullData.length);

/* -----------------------------------------
   Build ID → NAME lookup
------------------------------------------ */
const controlNameMap = {};

for (const c of controlIndex) {
  controlNameMap[c.controlId] = c.controlName;
}

console.log("Mapped IDs:", Object.keys(controlNameMap).length);


/* -----------------------------------------
   Recursive replacer
------------------------------------------ */
function replaceControlIds(obj) {

  if (Array.isArray(obj)) {
    return obj.map(replaceControlIds);
  }

  if (obj && typeof obj === "object") {

    const newObj = {};

    for (const key in obj) {

      let value = obj[key];

      // direct controlId fields
      if (key === "controlId" && controlNameMap[value]) {
        newObj["controlId"] = value;
        newObj["controlNameResolved"] = controlNameMap[value];
        continue;
      }

      // linkedControls arrays
      if (key === "linkedControls" && Array.isArray(value)) {
        newObj[key] = value.map(id =>
          controlNameMap[id] || id
        );
        continue;
      }

      // recurse
      newObj[key] = replaceControlIds(value);
    }

    return newObj;
  }

  return obj;
}

/* -----------------------------------------
   Process
------------------------------------------ */
console.log("Replacing control IDs with names...");
const resolved = replaceControlIds(fullData);

/* -----------------------------------------
   Save
------------------------------------------ */
fs.writeFileSync(
  OUTPUT_FILE,
  JSON.stringify(resolved, null, 2),
  "utf8"
);

console.log("Done!");
console.log("Output file:", OUTPUT_FILE);
