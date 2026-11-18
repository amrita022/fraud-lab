import sqlite3
import json
import os
from pathlib import Path
from datetime import datetime
from typing import Dict, Any, List, Optional
from ..core.config import settings

DB_PATH = settings.DATA_DIR / "experiments.db"

class ExperimentDatabase:
    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = db_path
        self._init_db()
        self._migrate_json_records()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self):
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS experiments (
                    id TEXT PRIMARY KEY,
                    dataset_id TEXT NOT NULL,
                    model_name TEXT NOT NULL,
                    preprocessing_config TEXT NOT NULL,
                    resampling_strategy TEXT NOT NULL,
                    random_seed INTEGER NOT NULL,
                    training_duration_sec REAL NOT NULL,
                    evaluation_metrics TEXT NOT NULL,
                    timestamp TEXT NOT NULL,
                    notes TEXT
                )
            """)
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_exp_timestamp ON experiments(timestamp DESC)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_exp_model ON experiments(model_name)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_exp_dataset ON experiments(dataset_id)")
            conn.commit()

    def _migrate_json_records(self):
        """Migrate any preexisting JSON experiments into SQLite if database is empty."""
        try:
            with self._get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT COUNT(*) FROM experiments")
                count = cursor.fetchone()[0]
                if count == 0 and settings.RESULTS_PATH.exists():
                    with open(settings.RESULTS_PATH, 'r') as f:
                        records = json.load(f)
                    for run in records:
                        run_id = run.get('id', f"exp-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}")
                        dataset_id = run.get('datasetName', 'European Cardholder Benchmark')
                        resampling = run.get('imbalanceStrategy', 'SMOTE')
                        timestamp = run.get('timestamp', datetime.utcnow().isoformat())
                        
                        # Process models inside the run
                        models = run.get('results', {})
                        for model_key, m_eval in models.items():
                            exp_pk = f"{run_id}_{model_key}"
                            prep_config = {
                                "testSize": run.get("testSize", 0.2),
                                "imbalanceStrategy": resampling,
                                "totalSamples": run.get("totalSamples", 15000)
                            }
                            cursor.execute("""
                                INSERT OR REPLACE INTO experiments 
                                (id, dataset_id, model_name, preprocessing_config, resampling_strategy, random_seed, training_duration_sec, evaluation_metrics, timestamp, notes)
                                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                            """, (
                                exp_pk,
                                dataset_id,
                                m_eval.get('modelName', model_key),
                                json.dumps(prep_config),
                                resampling,
                                42,
                                float(m_eval.get('trainingTimeSec', 0.0)),
                                json.dumps(m_eval),
                                timestamp,
                                f"Migrated benchmark baseline ({run_id})"
                            ))
                    conn.commit()
        except Exception as e:
            print(f"[ExperimentDB] Migration notice: {e}")

    def save_experiment(
        self,
        experiment_id: str,
        dataset_id: str,
        model_name: str,
        preprocessing_config: Dict[str, Any],
        resampling_strategy: str,
        random_seed: int,
        training_duration_sec: float,
        evaluation_metrics: Dict[str, Any],
        timestamp: Optional[str] = None,
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """Saves a structured experiment run to SQLite."""
        if not timestamp:
            timestamp = datetime.utcnow().isoformat() + "Z"

        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO experiments 
                (id, dataset_id, model_name, preprocessing_config, resampling_strategy, random_seed, training_duration_sec, evaluation_metrics, timestamp, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                experiment_id,
                dataset_id,
                model_name,
                json.dumps(preprocessing_config),
                resampling_strategy,
                random_seed,
                float(training_duration_sec),
                json.dumps(evaluation_metrics),
                timestamp,
                notes
            ))
            conn.commit()

        return self.get_experiment(experiment_id)

    def get_experiment(self, experiment_id: str) -> Optional[Dict[str, Any]]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM experiments WHERE id = ?", (experiment_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return self._row_to_dict(row)

    def list_experiments(self, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM experiments ORDER BY timestamp DESC LIMIT ? OFFSET ?", (limit, offset))
            rows = cursor.fetchall()
            return [self._row_to_dict(r) for r in rows]

    def _row_to_dict(self, row: sqlite3.Row) -> Dict[str, Any]:
        return {
            "id": row["id"],
            "datasetId": row["dataset_id"],
            "modelName": row["model_name"],
            "preprocessingConfig": json.loads(row["preprocessing_config"]),
            "resamplingStrategy": row["resampling_strategy"],
            "randomSeed": row["random_seed"],
            "trainingDurationSec": row["training_duration_sec"],
            "evaluationMetrics": json.loads(row["evaluation_metrics"]),
            "timestamp": row["timestamp"],
            "notes": row["notes"]
        }

experiment_db = ExperimentDatabase()
