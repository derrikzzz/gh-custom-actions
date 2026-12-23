# slim variant: same Python runtime without the build toolchain, so the image pulls/builds much faster
FROM python:3.12-slim

# copy requirements file into container, and install the packages the python code needs to run
COPY requirements.txt /requirements.txt
RUN pip install --no-cache-dir -r /requirements.txt

COPY deployment.py /deployment.py

ENTRYPOINT ["python", "/deployment.py"]
