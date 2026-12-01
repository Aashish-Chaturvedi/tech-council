import { decorateTalkBlock, decorateTalkOutline } from '../utils/talk-blocks.js';

// Run with: await (await import('/tests/talk-blocks.browser.js')).default()
export default function testTalkBlocks() {
  const results = [];
  const main = document.createElement('main');
  const section = document.createElement('div');
  section.className = 'section';
  main.append(section);
  document.body.append(main);
  const originalURL = window.location.href;
  const originalScroll = window.scrollY;
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const createBlock = (type, fields) => {
    const wrapper = document.createElement('div');
    wrapper.className = `talk-${type}-wrapper`;
    const block = document.createElement('div');
    Object.entries(fields).forEach(([name, text]) => {
      const row = document.createElement('div');
      const label = document.createElement('div');
      label.textContent = name;
      const value = document.createElement('div');
      value.textContent = text;
      row.append(label, value);
      block.append(row);
    });
    wrapper.append(block);
    section.append(wrapper);
    decorateTalkBlock(block, type);
    return block;
  };

  try {
    ['overview', 'takeaways', 'topic', 'question', 'followups', 'source'].forEach((type) => {
      const block = createBlock(type, {
        title: `Browser test ${type}`,
        question: 'Browser test question?',
        summary: 'Summary content.',
        takeaways: 'Takeaway content.',
        answer: 'Answer content.',
        items: 'Legacy follow-up.',
        source: 'Legacy source.',
        start: '0:00',
        end: '1:30',
      });
      const disclosure = block.querySelector('details');
      assert(disclosure?.open, `${type} starts expanded`);
      const heading = block.querySelector('.talk-block-heading');
      heading.click();
      assert(!disclosure.open, `${type} collapses when its heading is clicked`);
      heading.click();
      assert(disclosure.open, `${type} expands when its heading is clicked again`);
      disclosure.open = false;
      heading.blur();
      heading.focus();
      assert(!disclosure.open, `${type} does not toggle just because its heading gains focus`);
      heading.click();
      assert(disclosure.open, `${type} reopens when a pointer focuses and clicks its heading`);
      const header = block.querySelector('summary');
      assert(getComputedStyle(header).listStyleType === 'none', `${type} has no native arrow`);
      assert(
        ['none', 'normal', '""'].includes(getComputedStyle(header, '::after').content),
        `${type} has no decorative toggle indicator`,
      );
      const link = block.querySelector('.talk-section-link');
      assert(heading?.id && link?.hash === `#${heading.id}`, `${type} keeps its section link`);
      assert(
        block.querySelector('.talk-section-time')?.textContent.trim() === '[0:00 - 1:30]',
        `${type} keeps its timestamp range`,
      );
      assert(
        getComputedStyle(block.querySelector('.talk-section-time')).display === 'none',
        `${type} hides the timestamp from the UI`,
      );
      assert(
        block.dataset.start === '0' && block.dataset.end === '90',
        `${type} retains machine-readable timestamp attributes`,
      );
      if (type === 'question') {
        assert(
          block.querySelector('.talk-question-answer')?.textContent.includes('Answer content.'),
          'Question keeps its answer',
        );
      }
    });
    results.push('All block headings toggle expanded sections without native arrows');

    const duplicate = createBlock('topic', { title: 'Browser test topic', summary: 'Second topic.' });
    assert(duplicate.querySelector('h3').id.endsWith('-2'), 'Duplicate headings keep unique anchors');
    createBlock('question', { question: 'Hidden question?', status: 'Unresolved', answer: 'Not final.' });
    const unanswered = createBlock('question', { question: 'No answer?' });
    assert(unanswered.hidden && unanswered.parentElement.hidden, 'Unanswered questions stay hidden');
    assert(!section.textContent.includes('Hidden question?'), 'Unresolved questions stay hidden');
    results.push('Unique anchors and unanswered-question filtering are preserved');

    decorateTalkOutline(main);
    duplicate.querySelector('details').open = false;
    const link = main.querySelector(`.talk-summary-outline a[href="#${duplicate.querySelector('h3').id}"]`);
    assert(link, 'Topic remains in the summary outline');
    link.click();
    assert(duplicate.querySelector('details').open, 'Outline expands a collapsed topic');
    assert(document.activeElement === duplicate.querySelector('h3'), 'Outline focuses the heading');
    assert(window.location.hash === link.hash, 'Outline preserves deep-link navigation');
    assert(main.querySelector('.talk-summary-picker option'), 'Mobile section picker remains available');
    results.push('Outline opens collapsed topics and preserves focus, deep links, and mobile picker');
    return results;
  } finally {
    main.remove();
    window.history.replaceState(null, '', originalURL);
    window.scrollTo(0, originalScroll);
  }
}
