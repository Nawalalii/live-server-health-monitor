from fastapi import FastAPI, WebSocket
import asyncio
import psutil

from sqlalchemy import insert, select
from database import engine
from tables import readings

app = FastAPI()


def get_reading():
    return psutil.cpu_percent(interval=1)


@app.websocket("/ws/metrics")
async def websocket_metrics(websocket: WebSocket):
    await websocket.accept()

    while True:
        reading = get_reading()
        memory = psutil.virtual_memory().percent

        if reading > 80 or memory > 80:
            status = "warning"
        else:
            status = "ok"

        with engine.begin() as connection:
            statement = insert(readings).values(
                value=reading,
                memory=memory,
                status=status
            )
            connection.execute(statement)

        await websocket.send_json({
            "value": reading,
            "memory": memory,
            "status": status
        })

        await asyncio.sleep(2)


@app.get("/api/readings/recent")
def get_recent_readings():
    with engine.connect() as connection:
        statement = (
            select(readings)
            .order_by(readings.c.created_at.desc())
            .limit(10)
        )

        result = connection.execute(statement)
        rows = result.mappings().all()

        return [dict(row) for row in rows]