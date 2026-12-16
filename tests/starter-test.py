"""Run the two CPU-only baselines from the packaged example, with no LLM calls."""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

site = Path(__file__).resolve().parents[1]
repo = Path(sys.argv[1]).resolve()
framework_python = sys.argv[2] if len(sys.argv) > 2 else sys.executable
with tempfile.TemporaryDirectory() as temp:
    base = Path(temp)
    path = base / 'openrse-starter'
    with ZipFile(site / 'openrse-starter.zip') as bundle:
        assert bundle.testzip() is None
        bundle.extractall(base)
    for name in ('algorithm/recommend.py', 'pyproject.toml', 'task.yaml', 'myrec.py', 'README.md'):
        assert (path / name).read_bytes() == (site / 'starter' / name).read_bytes()
    plugin = base / 'plugins'
    # Install in a private target so registration never changes the user's environment.
    subprocess.run([sys.executable, '-m', 'pip', 'install', '--no-index', '--no-cache-dir',
                    '--no-deps', '--no-build-isolation', '--target', str(plugin), '.'],
                   cwd=path, check=True)
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1',
               PYTHONPATH=os.pathsep.join(map(str, [plugin, repo / 'src'])))
    def cli(*args):
        cmd = [framework_python, '-B', '-c', 'from openrse.cli import main; raise SystemExit(main())']
        return json.loads(subprocess.check_output(cmd + list(args), env=env, cwd=path))
    plan = cli('run', '--config', 'task.yaml', '--plan')
    assert plan['task'] == 'myrec-toy' and len(plan['methods']) == 13
    print('13 steps verified')
    for expected in (2/3, 1):
        if expected == 1:
            code = path / 'algorithm/recommend.py'
            code.write_text(code.read_text().replace('Counter(h).most_common(1)[0][0]', 'h[-1]'))
        result = cli('baseline', '--config', 'task.yaml')
        assert result['budget']['calls'] == result['budget']['tokens'] == 0
        assert result['stop_reason'] == 'baseline_only'
        assert result['metrics']['hit_at_1'] == expected
        print('CPU baseline passed', result['metrics'])
