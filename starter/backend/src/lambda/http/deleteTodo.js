import AWS from 'aws-sdk'
import { createLogger } from '../../utils/logger.mjs'

const logger = createLogger('todos')
const docClient = new AWS.DynamoDB.DocumentClient()
const todosTable = process.env.TODOS_TABLE

export async function handler(event) {
  const todoId = event.pathParameters.todoId

  try {
    // Delete the TODO item from DynamoDB
    await docClient
      .delete({
        TableName: todosTable,
        Key: {
          todoId: todoId,
          userId: event.requestContext.authorizer.userId
        }
      })
      .promise()

    logger.info('Deleted TODO', { todoId })

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Todo deleted successfully' })
    }
  } catch (error) {
    logger.error('Error deleting TODO', { error })
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Could not delete TODO' })
    }
  }
}
