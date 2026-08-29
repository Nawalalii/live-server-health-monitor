import asyncio
import websockets


async def test_websocket():
    async with websockets.connect("ws://localhost:8000/ws/metrics") as websocket:
        while True:
            message = await websocket.recv()
            print(message)


asyncio.run(test_websocket())
