import json, sys
from jsonschema import Draft202012Validator

schema = json.load(open("content/schema/lesson.schema.json"))
defname, instance = sys.argv[1], json.loads(sys.argv[2])
sub = {"$defs": schema["$defs"], "$ref": f"#/$defs/{defname}"}
errors = list(Draft202012Validator(sub).iter_errors(instance))
print("PASS" if not errors else "FAIL: " + errors[0].message)