import uvicorn
import time
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request
from app.routers.api import router as api_router
from app.utils.logging import logging_middleware, logger

app = FastAPI()

# Add logging middleware
app.middleware("http")(logging_middleware)

origins = [
    "*",
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:8000",
    "http://192.168.29.112",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router)



if __name__ == '__main__':
    # uvicorn.run("main:app", host='', port=8000, log_level="info", reload=True)
    uvicorn.run("main:app", host="0.0.0.0", port=8000, log_level="info", reload=True)
    print("running")



@app.get('/')
async def root():
    word = "Hello World"
    word_without_spaces = word.replace(" ", "")
    print(word_without_spaces)  # Output: "HelloWorld"
    logger.info("Root endpoint called")
    return {'message': word_without_spaces}

def print_hi(name):
    # Use a breakpoint in the code line below to debug your script.
    print(f'Hi, {name}')  # Press Ctrl+F8 to toggle the breakpoint.




# See PyCharm help at https://www.jetbrains.com/help/pycharm/
