import AWS from 'aws-sdk'
import { createLogger } from '../../utils/logger.mjs'

const logger = createLogger('todos')
const docClient = new AWS.DynamoDB.DocumentClient()
const todosTable = process.env.TODOS_TABLE

export async function handler(event) {
  const userId = event.requestContext.authorizer.userId

  try {
    // Query DynamoDB for all TODOs for the current user
    const result = await docClient
      .query({
        TableName: todosTable,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId
        }
      })
      .promise()

    const items = result.Items

    logger.info('Fetched TODOs', { userId, count: items.length })

    return {
      statusCode: 200,
      body: JSON.stringify({ items })
    }
  } catch (error) {
    logger.error('Error fetching TODOs', { error })

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Could not fetch TODOs' })
    }
  }
}
