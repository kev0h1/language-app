// No DOM, clock or storage dependencies. A memory belongs to a scene AND a skill.
const Learning = (() => {
  const skills = ['listen', 'speak', 'read', 'write'];
  const intervals = [10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5, 45 * 864e5];
  const key = ({id, skill}) => id + '/' + skill;
  const clean = text => text.toLowerCase().normalize('NFC').replace(/[’']/gu,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function initial() {
    return {name: 'Kevin', level: 1, adaptive: true, focus: 'auto', interest: 'All', saved: [],
      completed: {}, memory: {}, session: null, voice: 'auto', motion: true};
  }
  function evidence(state, skill) {
    return Object.values(state.memory).filter(m => m.skill === skill && m.attempts);
  }
  function priority(state, skill) {
    const records = evidence(state, skill);
    const ease = records.reduce((n, m) => n + Math.min(3, m.box), 0);
    // Start unexplored skills between recent misses and confident recall.
    const focus = state.focus === 'auto' ? state.suggestedSkill : state.focus;
    return (ease + 0.6) / (records.length + 1) - (focus === skill ? 4 : 0);
  }
  function order(state) {
    return [...skills].sort((a,b) => priority(state, a) - priority(state, b));
  }
  function level(state) {
    if (state.adaptive === false) return state.level;
    const practiced = skills.filter(k => evidence(state, k).filter(m => m.box > 0).length >= 2);
    const retained = skills.filter(k => evidence(state, k).filter(m => m.box >= 2).length >= 2);
    return Math.max(state.level, retained.length >= 3 ? 3 : practiced.length >= 3 ? 2 : 1);
  }
  function recommend(state, stories) {
    const target = level(state);
    function cost(s) {
      return 4 * Math.abs(s.level - target) - (s.topic === state.interest ? 5 : 0);
    }
    const fresh = stories.filter(s => !state.completed[s.id]);
    if (fresh.length) return fresh.sort((a,b) => cost(a) - cost(b))[0];
    return [...stories].sort((a,b) => state.completed[a.id] - state.completed[b.id])[0];
  }
  function due(state, now) {
    return Object.values(state.memory).filter(m => m.due <= now)
      .sort((a,b) => a.box - b.box || a.due - b.due)
      .map(({id,skill}) => ({id,skill}));
  }
  function grade(state, task, result, now) {
    const old = state.memory[key(task)] || {...task, box:0, attempts:0, hits:0};
    // Advance only on delayed, independent recall. An early replay can't farm intervals.
    if (result === 'skip' || (result === 'pass' && old.due > now)) return old;
    const hit = result === 'pass';
    const box = hit ? Math.min(old.box + 1, intervals.length - 1) : 0;
    const record = {id:task.id, skill:task.skill, attempts:old.attempts + 1,
      hits:old.hits + Number(hit), last:result, at:now, transfer:!!task.transfer, box, due:now + intervals[box]};
    if (state.suggestedSkill === task.skill) delete state.suggestedSkill;
    state.memory[key(task)] = record;
    return record;
  }
  function vary(state, tasks) {
    for (const task of tasks) {
      if (!['speak','write'].includes(task.skill)) continue;
      const prior = state.memory[key(task)];
      // Keep the same prompt after a miss. On success, transfer to a new context.
      task.transfer = prior ? (prior.box ? !prior.transfer : prior.transfer) : level(state) === 3;
    }
    return tasks;
  }
  function material(story, task) {
    return task.transfer ? {...story, ...story.transfer} : story;
  }
  function lesson(state, story, now) {
    const review = due(state, now).filter(t => t.id !== story.id).slice(0,2);
    const tasks = order(state).map(skill => ({id:story.id,skill}));
    // Finish the current story together. A due exercise from elsewhere is a coda.
    return {kind:'lesson', flow:1, id:story.id, page:0, tasks:vary(state,[...tasks,...review]), index:0,
      minutes:10,stopAt:tasks.length+review.length,updated:now,results:[]};
  }
  function practice(state, stories, skill, now) {
    let tasks = due(state, now);
    if (skill !== 'review') {
      // Return to stories the learner has met, then introduce a new setting.
      const score = s => {
        const m = state.memory[key({id:s.id,skill})];
        if (m && m.due <= now) return m.box - 10;
        if (!m) return state.completed[s.id] ? -3 : Math.abs(s.level - level(state));
        return 3 + m.box;
      };
      tasks = [...stories].sort((a,b) => score(a) - score(b)).map(s => ({id:s.id,skill}));
    }
    return {kind:skill, tasks:vary(state,tasks.slice(0,skill === 'review' ? 8 : 3)), index:0, results:[]};
  }
  function scaffold(state, task) {
    const m = state.memory[key(task)];
    if (m) return !m.box;
    return level(state) === 1;
  }
  function answers(story, gap) {
    return gap ? [story.write[2]] : [story.write[1], ...story.write.slice(4)];
  }
  function matches(input, accepted) {
    return Boolean(clean(input)) && accepted.some(s => clean(s) === clean(input));
  }
  const attemptedAt = record => record.at ?? record.due - intervals[record.box];
  return {skills, attemptedAt, initial, material, evidence, order, level, recommend, due, grade, lesson,
    practice, scaffold, answers, matches, key};
})();
if (typeof module !== 'undefined') module.exports = Learning;
