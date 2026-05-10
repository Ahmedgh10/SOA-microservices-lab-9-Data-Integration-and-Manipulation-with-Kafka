require('dotenv').config();

const { Kafka } = require('kafkajs');
const { initDb, insertKafkaMessage } = require('./db');

const kafka = new Kafka({
  clientId: 'tp9-consumer',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'test-group' });
const topic = process.env.KAFKA_TOPIC || 'test-topic';

const run = async () => {
  await initDb();
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const value = message.value?.toString();
      const payload = value ? JSON.parse(value) : null;

      const saved = await insertKafkaMessage({
        topic,
        partition,
        offset: message.offset,
        key: message.key?.toString() || null,
        payload,
      });

      console.log({
        id: saved.id,
        topic,
        partition,
        offset: message.offset,
        key: message.key?.toString(),
        payload,
      });
    },
  });
};

run().catch(console.error);
