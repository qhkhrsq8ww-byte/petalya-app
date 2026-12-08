# 三版本 SHA-256 追溯表

由 `build_final.py` 根据实际文件生成。

## 1. 原始冻结素材（执行前后一致）

| 文件 | SHA-256 | 状态 |
|---|---|---|
| `art/sunflower/source/raw-01.png` | `85c36ce2c7f40e2ac37d29213e4ede2595b9529498db0fc6bb0ab5cd743a27cc` | 未修改 |
| `art/sunflower/source/raw-02.png` | `5f6a008efb8817be1423963ee4c4325cbd5af8c54c50e1d75456057a60e56c2c` | 未修改 |
| `art/sunflower/source/raw-03.png` | `3d5dca05ac4946a3822907ff7cb9fd536c965e50060eca74f07822c1b27172f8` | 未修改 |
| `art/sunflower/source/raw-04.png` | `cb1470f6a6705882f4b2b06514dbd2e29c5c833ee12014899ecc2967207816b7` | 未修改 |
| `art/sunflower/source/raw-05.png` | `002114fd4dcbbc28c7762db08c73ec91a527b7c13830b14fb3c13ad41a5f22c7` | 未修改 |
| `art/sunflower/source/raw-07.png` | `4cf8b65fdeb17c2bca5026ded023b270d40c5e0f3fae8b425fff2403292868bb` | 未修改 |
| `art/sunflower/source/raw-08.png` | `a141df768bf01cb73342933070a45b7b48b8e851bb08067417a69cf7e88dd5e3` | 未修改 |
| `public/assets/f8f28.png` | `4a8e4678bf69a4e934c375756fdeaec850bb3e03f36aee4a0867de39003f8a0b` | 未修改 |
| `public/assets/sunflower-cutout.webp` | `dc2f5bece64664570013394afb49ad9db219048a3e728960fec1f1be0b94c815` | 未修改 |

## 2. 01–08 透明 PNG：第二轮候选 → 本轮最终

| 阶段 | 第二轮候选 SHA-256 | 本轮最终 SHA-256 | 状态 |
|---|---|---|---|
| 01 | `1b7dfcfeea2cb2c0b30e9c10f2d9a98d2546a781c558c17f75c0e01e40989dd7` | `1b7dfcfeea2cb2c0b30e9c10f2d9a98d2546a781c558c17f75c0e01e40989dd7` | 检查通过，未修改（字节复制） |
| 02 | `26139deedc879596edd9b229473d627c2b3ea79603ba239a09c492b0c6005964` | `26139deedc879596edd9b229473d627c2b3ea79603ba239a09c492b0c6005964` | 检查通过，未修改（字节复制） |
| 03 | `7a9747aadfe6a0ddbd9ec70fd5d0270454b5481112f02d47318fa405fd033925` | `7a9747aadfe6a0ddbd9ec70fd5d0270454b5481112f02d47318fa405fd033925` | 检查通过，未修改（字节复制） |
| 04 | `f76ab92e4efb5f09cf58a63ffd2f455f019d04c4fcd29693b040f18f480815be` | `f76ab92e4efb5f09cf58a63ffd2f455f019d04c4fcd29693b040f18f480815be` | 检查通过，未修改（字节复制） |
| 05 | `0446ef542048033c6e9626fee6eead2ad97eae12638e20b8d68800c3ad5cbc32` | `0446ef542048033c6e9626fee6eead2ad97eae12638e20b8d68800c3ad5cbc32` | 检查通过，未修改（字节复制） |
| 06 | `3842186e2662728c986c347188b11588ef1e5908bb88f8bf8f9b3fdf4a9805fd` | `3842186e2662728c986c347188b11588ef1e5908bb88f8bf8f9b3fdf4a9805fd` | 检查通过，未修改（字节复制） |
| 07 | `762fc4d5292d8e2df30deef7605b540f5455977799543fbb904a6401370f1992` | `762fc4d5292d8e2df30deef7605b540f5455977799543fbb904a6401370f1992` | 检查通过，未修改（字节复制） |
| 08 | `683b4a6aa111d90114df00fd5e6f75a1349f6490d2ba40f368bae2b47392415c` | `fa6cab0b9e506ffaf26b70a7924d721c6e17bb1939c7f80e1be6543ce7554eac` | 已修改：主花序梗 |

## 3. 分层素材

| 文件 | 第二轮 SHA-256 | 本轮 SHA-256 | 状态 |
|---|---|---|---|
| `05-lateral_branch_bud.png` | `c8d259482a0cb08b10f317e1c27603b9d6271c5f56e56cd0b14d043e951bf5b6` | `c8d259482a0cb08b10f317e1c27603b9d6271c5f56e56cd0b14d043e951bf5b6` | 检查通过，未修改（字节复制） |
| `05-stem_and_lower_leaves.png` | `941269ee334f438e2cdcc48ee583fad8b96977ca91b243ae379d06357ce6057a` | `941269ee334f438e2cdcc48ee583fad8b96977ca91b243ae379d06357ce6057a` | 检查通过，未修改（字节复制） |
| `05-stem_upper_and_head.png` | `60b7b2cd7805bb6130b8f382c56a137de0c93f18b0489b038eb1f028089f0b62` | `60b7b2cd7805bb6130b8f382c56a137de0c93f18b0489b038eb1f028089f0b62` | 检查通过，未修改（字节复制） |
| `06-lateral_branch_bud.png` | `c05ae4a15a42c36c9eacb27616962649d55f85c769ae41a57d196adba668800b` | `c05ae4a15a42c36c9eacb27616962649d55f85c769ae41a57d196adba668800b` | 检查通过，未修改（字节复制） |
| `06-stem_and_lower_leaves.png` | `e54c40884917d108f009e64ad0146a6391638a05d8b50db2ad6133c32349c1c0` | `e54c40884917d108f009e64ad0146a6391638a05d8b50db2ad6133c32349c1c0` | 检查通过，未修改（字节复制） |
| `06-stem_upper_and_head.png` | `deb3d33fb9a144fb85f95d3cf20bee81b3edead666ed0c238e25caeebc3cdf2e` | `deb3d33fb9a144fb85f95d3cf20bee81b3edead666ed0c238e25caeebc3cdf2e` | 检查通过，未修改（字节复制） |
| `07-disk_florets_maturation.png` | `f19804836f5768dc42901c11a54136bbe399ce947641eade3c24f94dcd80fbc3` | `f19804836f5768dc42901c11a54136bbe399ce947641eade3c24f94dcd80fbc3` | 检查通过，未修改（字节复制） |
| `07-lateral_branch_bud.png` | `c9d87535809e7aeb367351e3e964ffe41730d6597dddcfaf1d8207b961c99d49` | `c9d87535809e7aeb367351e3e964ffe41730d6597dddcfaf1d8207b961c99d49` | 检查通过，未修改（字节复制） |
| `07-stem_and_lower_leaves.png` | `45a769dca335846422db799b45f8f7fb3476acf314ade1ac31dadf6086032ce0` | `45a769dca335846422db799b45f8f7fb3476acf314ade1ac31dadf6086032ce0` | 检查通过，未修改（字节复制） |
| `07-stem_upper_and_head.png` | `c4b1aa9a7d6cd774d6525b2f01438827ffb715be8d183b79a1cbace91e1189f4` | `c4b1aa9a7d6cd774d6525b2f01438827ffb715be8d183b79a1cbace91e1189f4` | 检查通过，未修改（字节复制） |
| `08-disk_florets_maturation.png` | `93034885b23e20d51a2aa7a43ba79346b7d6c627ff9cf51e39a8dcce5f11993d` | `c49d98fd21cfe0f41322701c7e15d7779a4ddd98aade6665b777241b76db0edb` | 按第二轮规则重建（08 已修改） |
| `08-lateral_branch_bud.png` | `eefe8c2730d6f40d07d355f0587a3817c2237f7d02d265fcd34ca90ad6d65e5a` | `af179afd082f0cb92f0a9258392b3e5cbe31299da328881a8cf3a3370264c5bc` | 按第二轮规则重建（08 已修改） |
| `08-stem_and_lower_leaves.png` | `a40c44338bf5c06046f3ebc9d9970620fafebcf1e1bd0278d578f0358d19fd48` | `b27e310facaa1c5c3bb1ec2e4eefb7e73814dcd1822a3a89132676d952ed29b8` | 按第二轮规则重建（08 已修改） |
| `08-stem_upper_and_head.png` | `bbaa6094ae15a8adbf51ebc124d58934a1ebace259a16d8607d4fbd03ef77c48` | `329ec67b8904e2b5dc622a8f29aa3e00e39264f2a1bd379773b71f8118724cd1` | 按第二轮规则重建（08 已修改） |

## 4. 08 修改前后（960 × 1280 工作画布）

- 修改前（第二轮候选副本）：`bb7a1d7af20909b63cbbe6e0582536edd45e861d9d9245cd856551417e97c3e7`
- 修改后：`be5564ff8151254df88731246c25ffc2cbc18f6f3492e1589dfa65ffb989b589`

完整清单：`checksums/1-originals.sha256`、`2-round-2-candidates.sha256`、`3-round-2-final.sha256`。
