const allowedTypes = ['StreetLight', 'Road', 'Waste', 'Water', 'Other'];

export function normalizeImportRows(rows) {
  return rows.map((row, index) => {
    const rawType = String(row.issueType ?? row.type ?? '').trim().toLowerCase();
    const type = allowedTypes.find((item) => item.toLowerCase() === rawType);
    const rawPriority = String(row.priority ?? '').trim().toLowerCase();
    const priority = ({ low: 1, basse: 1, medium: 2, normale: 2, high: 3, elevee: 3, élevée: 3 })[rawPriority]
      ?? (['1', '2', '3'].includes(rawPriority) ? Number(rawPriority) : null);
    const location = String(row.location ?? '').trim();
    const description = String(row.description ?? '').trim();
    const errors = [];
    if (!location) errors.push('Lieu manquant');
    if (!description) errors.push('Description manquante');
    if (!type) errors.push('Type invalide');
    if (!priority) errors.push('Priorité invalide');
    return { index, source: row, type, priority, location, description, errors, valid: errors.length === 0 };
  });
}
