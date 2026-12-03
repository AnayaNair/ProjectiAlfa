from typing import Any
import psycopg2
from app.config import config
def connectdb() -> Any:
    conn = None
    cur = None
    params = config.config()
    conn = psycopg2.connect(**params)
    cur = conn.cursor()


    return cur

def connectdb1() -> Any:
    conn = None
    cur = None
    params = config.config()
    conn = psycopg2.connect(**params)
    # cur = conn.cursor()
    # cur.execute('SELECT * from gate')

    # db_version = cur.fetchone()

    return conn