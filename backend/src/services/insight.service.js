const {
  totalOpenTasks,
  countTasksByPriority,
  countDueSoon
} = require('./task.service');


function getInsights() {
  const totalOpen = totalOpenTasks();
  const priorityDist = countTasksByPriority(); // {Low, Medium, High}
  const dueSoon3 = countDueSoon(3);
  const dueSoon7 = countDueSoon(7);

  
  const highCount = priorityDist.High || 0;
  const mediumCount = priorityDist.Medium || 0;
  const lowCount = priorityDist.Low || 0;
  const totalPrioritized = highCount + mediumCount + lowCount || 0;


  let dominantPriority = null;
  if (totalPrioritized > 0) {
    if (highCount >= mediumCount && highCount >= lowCount) dominantPriority = 'High';
    else if (mediumCount >= highCount && mediumCount >= lowCount) dominantPriority = 'Medium';
    else dominantPriority = 'Low';
  }

  const parts = [];
  parts.push(`You have ${totalOpen} open task${totalOpen === 1 ? '' : 's'}.`);

  if (dominantPriority) {
    parts.push(`Most open tasks are ${dominantPriority} priority (${highCount} high, ${mediumCount} medium, ${lowCount} low).`);
  } else {
    parts.push('No tasks yet — good start!');
  }

  if (dueSoon3 > 0) {
    parts.push(`${dueSoon3} task${dueSoon3 === 1 ? '' : 's'} due within 3 days — consider prioritizing.`);
  } else if (dueSoon7 > 0) {
    parts.push(`${dueSoon7} task${dueSoon7 === 1 ? '' : 's'} due within a week.`);
  } else {
    parts.push('No tasks due in the next 7 days.');
  }

  if (totalOpen >= 10) {
    parts.push('Backlog is large — consider breaking tasks into smaller items or triaging priorities.');
  } else if (totalOpen >= 5) {
    parts.push('Moderate backlog — keep an eye on approaching due dates.');
  } else if (totalOpen === 0) {
    parts.push('Nice! No open tasks.');
  }

  const summary = parts.join(' ');

  
  const structured = {
    totalOpen,
    priorityDistribution: {
      high: highCount,
      medium: mediumCount,
      low: lowCount
    },
    dueSoon: {
      within3days: dueSoon3,
      within7days: dueSoon7
    },
    summary
  };

  return structured;
}

module.exports = { getInsights };
