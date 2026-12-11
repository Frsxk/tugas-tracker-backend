const prisma = require('../prisma/client');

const STATUS_VALUES = ['HADIR', 'IZIN', 'SAKIT', 'ALPA'];

exports.getAll = async (req, res) => {
  try {
    const { mataKuliahId } = req.query;
    if (mataKuliahId !== undefined && (typeof mataKuliahId !== 'string' || mataKuliahId === '')) {
      return res.status(400).json({ error: 'mataKuliahId must be a non-empty string' });
    }

    const kehadiran = await prisma.kehadiran.findMany({
      where: {
        userId: req.userId,
        ...(mataKuliahId !== undefined && { mataKuliahId })
      },
      orderBy: [{ mataKuliahId: 'asc' }, { pertemuanKe: 'asc' }]
    });
    res.json(kehadiran);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.upsert = async (req, res) => {
  try {
    const { mataKuliahId, pertemuanKe, status } = req.body ?? {};
    if (typeof mataKuliahId !== 'string' || mataKuliahId === '') {
      return res.status(400).json({ error: 'mataKuliahId must be a non-empty string' });
    }
    if (!Number.isInteger(pertemuanKe) || pertemuanKe < 1) {
      return res.status(400).json({ error: 'pertemuanKe must be an integer of at least 1' });
    }
    if (!STATUS_VALUES.includes(status)) {
      return res.status(400).json({ error: `status must be one of ${STATUS_VALUES.join(', ')}` });
    }

    const course = await prisma.mataKuliah.findFirst({
      where: { id: mataKuliahId, userId: req.userId },
      select: { totalPertemuan: true }
    });
    if (!course) return res.status(404).json({ error: 'Mata Kuliah not found' });
    if (pertemuanKe > course.totalPertemuan) {
      return res.status(400).json({ error: `pertemuanKe must be between 1 and ${course.totalPertemuan}` });
    }

    const kehadiran = await prisma.kehadiran.upsert({
      where: { mataKuliahId_pertemuanKe: { mataKuliahId, pertemuanKe } },
      update: { status },
      create: { mataKuliahId, pertemuanKe, status, userId: req.userId }
    });
    res.json(kehadiran);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const result = await prisma.kehadiran.deleteMany({
      where: { id: req.params.id, userId: req.userId }
    });
    if (result.count === 0) return res.status(404).json({ error: 'Kehadiran not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
