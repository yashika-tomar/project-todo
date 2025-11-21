import AWS from 'aws-sdk'
import { createLogger } from '../../utils/logger.mjs'

const logger = createLogger('todos')
const s3 = new AWS.S3({ signatureVersion: 'v4' })
const bucketName = process.env.ATTACHMENTS_BUCKET
const urlExpiration = process.env.URL_EXPIRATION || 300 // default 5 minutes

export async function handler(event) {
  const todoId = event.pathParameters.todoId
  const userId = event.requestContext.authorizer.userId

  try {
    const attachmentKey = `${todoId}.jpg` // or adjust based on your file type

    // Generate presigned URL
    const uploadUrl = s3.getSignedUrl('putObject', {
      Bucket: bucketName,
      Key: attachmentKey,
      Expires: Number(urlExpiration)
    })

    logger.info('Generated upload URL', { todoId, userId, uploadUrl })

    return {
      statusCode: 200,
      body: JSON.stringify({ uploadUrl })
    }
  } catch (error) {
    logger.error('Error generating upload URL', { error })

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Could not generate upload URL' })
    }
  }
}
