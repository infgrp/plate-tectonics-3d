#!/bin/sh
# src/*.js 를 이어 lab.js 를 만들고 _labkit 으로 index.html 을 조립한다
cd "$(dirname "$0")" && cat src/*.js > lab.js && py -3.12 "D:\\python_projects\\_labkit\\mklab.py" .
