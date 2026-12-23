//javascript action that will deploy code produced by build step to s3 bucket

import * as core from "@actions/core";
import * as exec from "@actions/exec";

async function run() {
  // Get some input values, need some information about the deployment target; want to build actions that are reusable
  const bucket = core.getInput("bucket", { required: true });
  const bucketRegion = core.getInput("bucket-region") || "us-east-1"; //value will be needed
  const distFolder = core.getInput("dist-folder", { required: true });

  //use these values to target the s3 bucket and send dist files to it
  //uplaod files

  //the aws cli is preinstalled in the ubuntu images, so we can use it to upload files to s3, allows us to send commands to AWS account
  const s3Uri = `s3://${bucket}`; //inject bucket using backticks and ${}
  core.notice("Deploying to S3"); //log a message to github actions workflow log
  // pass arguments as an array so input values can't inject extra shell arguments; await so failures fail the step
  await exec.exec("aws", [
    "s3",
    "sync",
    distFolder,
    s3Uri,
    "--region",
    bucketRegion,
  ]); //sync command to upload files to s3 bucket
  //tells aws cli which local folder should be synchronised with remote s3 bucket, can be executed in regular shell of runner as well

  //dynamically generate URL of website hosted in s3 bucket (generate output)
  const websiteUrl = `http://${bucket}.s3-website-${bucketRegion}.amazonaws.com`;
  core.setOutput("website-url", websiteUrl); //output to be used in other steps of the workflow
}

run().catch((error) => core.setFailed(error.message));

//javascript packages to use in actions are available in the github actions toolkit, can be used to interact with github actions environment
