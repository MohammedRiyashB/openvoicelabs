# Training pipeline

Before training:
1. Create a manifest recording source, license, consent evidence reference, language, speaker ID, duration and split.
2. Reject data without documented training rights.
3. Split by speaker to prevent evaluation leakage.
4. Run audio integrity checks and save preprocessing reports.
5. Record code revision, manifest hash, configuration and random seed.

Training scripts are intentionally not enabled until a compatible licensed baseline and dataset are selected.
