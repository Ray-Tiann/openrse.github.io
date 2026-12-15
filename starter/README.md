# 给 OpenRSE 接入一个推荐算法

本例用三条合成用户历史演示如何接入自定义任务。算法为每人推荐历史中最常出现的商品，评分器用一个固定的下一件商品作为真值，计算 Hit@1。基线运行只用 CPU，无需 API 密钥、模型权重或数据下载。

## 运行

使用 Python 3.10 或更新版本，在已安装 OpenRSE 核心包的虚拟环境里进入本示例目录。首次使用 OpenRSE 时，可在 [OpenRSE 仓库](https://github.com/openrse/OpenRSE) 根目录先执行 `python -m pip install -e .`，再回到包含本文件的目录。

1. 安装本目录里的任务适配器。请在与 `openrse` 相同的 Python 环境里执行。

   ```sh
   python -m pip install --no-deps .
   ```

   若环境已备好 `setuptools>=65` 和 `wheel`，可以改用完全离线的安装命令。

   ```sh
   python -m pip install --no-index --no-build-isolation --no-deps .
   ```

2. 预览任务。应看到 `myrec-toy` 和 13 步方法清单。此命令只检查配置与方法选择。

   ```sh
   openrse run --config task.yaml --plan
   ```

3. 运行基线，检查从算法到评分器的整个过程。

   ```sh
   openrse baseline --config task.yaml
   ```

   预期输出包括 `stop_reason: baseline_only`、`metrics.hit_at_1 ≈ 0.6667`、`budget.calls: 0`。每次运行都会创建新的 `runs/<运行 ID>/`。其中的 `final/` 包含 `predictions.json`、`metrics.json` 和 `summary.json`。

## 核对分数

| 用户历史 | 预测 | 下一件商品 | 是否命中 |
| --- | --- | --- | --- |
| 0, 1, 0 | 0 | 0 | 是 |
| 2, 1, 2 | 2 | 2 | 是 |
| 1, 1, 2 | 1 | 2 | 否 |

试着在 `algorithm/recommend.py` 里只替换生成预测的那一行，改为推荐最近一次出现的商品。

```python
predictions = [h[-1] for h in histories]
```

再次执行 `openrse baseline --config task.yaml`，这三条样本的 Hit@1 会变成 1.0。这里的数据特意选来说明评分如何变化，无法推断两种算法在真实业务上的优劣。

## 换成自己的任务

- `pyproject.toml` 在 `openrse.task_adapters` 下注册 `myrec`，对应 `myrec.py` 的 `MyAdapter`。使用其他名字时，一并更新 `task.yaml` 的 `scenario.adapter`。
- `algorithm/recommend.py` 属于可编辑算法目录。保留输出参数约定即可替换推荐规则。这个示例在框架的 `training_command` 阶段直接生成预测，无模型训练。
- `myrec.py` 位于可编辑目录外，负责源码范围、语法检查、执行命令、固定评分和产物校验。换数据时请同步修改样本数与合法商品范围、验证目标、读写格式及任务检查条件。修改适配器或入口声明后需要重新安装本目录。
- `task.yaml` 中的相对路径以配置文件所在目录为起点。更换指标时应同步修改 `read_evaluation` 所返回的指标键和优化方向。更换数据或评分协议时请更新 `protocol_id`，以便区分不同实验。

本例只验证自定义任务预览和本地基线。完整的智能体研究还需要配置模型、运行环境和预算，可能产生费用。请保留预览命令的 `--plan`。本地模式会执行算法代码，请只运行可信来源。
