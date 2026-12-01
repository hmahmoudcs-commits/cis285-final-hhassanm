import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString:
      process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_PRISMA_URL,
  }),
})

async function main() {
  await prisma.group.upsert({
    where: { id: 'final-demo' },
    update: {},
    create: {
      id: 'final-demo',
      name: 'Final Demo Group',
      information: 'A sample group for exploring Spliit.',
      currency: '$',
      currencyCode: 'USD',
      participants: {
        create: [
          { id: 'final-demo-alex', name: 'Alex' },
          { id: 'final-demo-jamie', name: 'Jamie' },
          { id: 'final-demo-sam', name: 'Sam' },
        ],
      },
      expenses: {
        create: [
          {
            id: 'final-demo-dinner',
            title: 'Welcome dinner',
            amount: 8400,
            paidById: 'final-demo-alex',
            paidFor: {
              create: [
                { participantId: 'final-demo-alex' },
                { participantId: 'final-demo-jamie' },
                { participantId: 'final-demo-sam' },
              ],
            },
          },
          {
            id: 'final-demo-groceries',
            title: 'Groceries',
            amount: 3650,
            paidById: 'final-demo-jamie',
            paidFor: {
              create: [
                { participantId: 'final-demo-alex' },
                { participantId: 'final-demo-jamie' },
                { participantId: 'final-demo-sam' },
              ],
            },
          },
          {
            id: 'final-demo-taxi',
            title: 'Taxi',
            amount: 2400,
            paidById: 'final-demo-sam',
            paidFor: {
              create: [
                { participantId: 'final-demo-alex' },
                { participantId: 'final-demo-sam' },
              ],
            },
          },
        ],
      },
    },
  })
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
