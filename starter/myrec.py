import json
from pathlib import Path
from openrse.contracts import CommandSpec


class MyAdapter:
    supports_source_research = True

    def inspect(self, scenario):
        if not (scenario.repository / "recommend.py").is_file():
            raise ValueError("Missing recommend.py")
        if (scenario.protocol_id, scenario.metric, scenario.direction) != ("myrec-next-v1", "hit_at_1", "max"):
            raise ValueError("Expected myrec-next-v1, maximizing hit_at_1")
        return {"ready": True}

    def source_layout(self, scenario):
        return {"editable_paths": ["recommend.py"], "protected_paths": []}

    def editable_files(self, scenario, workspace=None, *, suffixes=None):
        if suffixes is not None and ".py" not in suffixes:
            return {}
        return {"recommend.py": (workspace or scenario.repository) / "recommend.py"}

    def validate_changes(self, parent, workspace):
        if set(workspace.iterdir()) != {workspace / "recommend.py"} or not (workspace / "recommend.py").is_file():
            raise ValueError("Only recommend.py is editable")

    def checks_command(self, scenario, workspace):
        check = "import ast, pathlib; ast.parse(pathlib.Path('recommend.py').read_text(encoding='utf-8'))"
        return CommandSpec(argv=[scenario.python, "-I", "-c", check], cwd=workspace)

    def training_command(self, scenario, plan, workspace, artifacts):
        # This rule-based baseline predicts directly. No model is fitted.
        args = [scenario.python, "-I", "recommend.py", str(artifacts / "predictions.json")]
        return CommandSpec(argv=args, cwd=workspace)

    def validation_command(self, scenario, workspace, artifacts):
        args = [scenario.python, "-B", str(Path(__file__).resolve()), str(artifacts)]
        return CommandSpec(argv=args, cwd=artifacts)

    def read_evaluation(self, artifacts):
        return json.loads((artifacts / "metrics.json").read_text(encoding="utf-8"))

    def required_artifacts(self):
        return ["predictions.json", "metrics.json"]


if __name__ == "__main__":
    import sys
    output = Path(sys.argv[1])
    pred = json.loads((output / "predictions.json").read_text(encoding="utf-8"))
    truth = [0, 2, 2]
    if not isinstance(pred, list) or len(pred) != len(truth) or not all(type(p) is int and 0 <= p <= 2 for p in pred):
        raise ValueError("Expected three item IDs")
    score = sum(p == t for p, t in zip(pred, truth)) / len(truth)
    (output / "metrics.json").write_text(json.dumps({"hit_at_1": score}), encoding="utf-8")
