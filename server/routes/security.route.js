import express from 'express';
import axios from 'axios';

const router = express.Router();

router.get('/arp-alerts', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/alerts');
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching ARP alerts:", error.message);
    res.status(500).json({ error: "Failed to fetch from ARP IDS service" });
  }
});

export default router;
