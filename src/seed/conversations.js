// Conversations on the seeded review tasks (Commenting Capabilities, page 124:16232).
// A conversation is an originating comment plus replies; `entity` is a node of the task's
// diagram (see diagrams.js). It is closed when one of its replies is a "decision".
// Text shorthand ({@person}, {#comment code}) is parsed by richDoc.js parseDoc.
export function buildConversations({ at }) {
  const conv = (prefix, n, entityId, messages, approval) => ({
    id: `c${n}`,
    entityId,
    approval: approval || 'pending',
    messages: messages.map((m) => ({
      type: 'standard',
      priority: 'none',
      resolverIds: [],
      related: [],
      edited: false,
      modifiedAt: m.postedAt,
      modifiedBy: m.authorId,
      ...m,
      id: `m${m.number}`,
      code: `${prefix}-C-${m.number}`,
    })),
  });
  const msg = (number, authorId, postedAt, text, extra) => ({
    number,
    authorId,
    postedAt,
    text,
    ...extra,
  });

  return {
    'rev-81/t1': [
      conv('PFS-1-T-1', 4, 'n5', [
        msg(
          4,
          'john',
          at(-6, -3),
          '{@maria} The regulator lock-up pressure in the table doesn’t match the value used in the sizing analysis. Which one is current?',
          { type: 'question', priority: 'high', resolverIds: ['maria'] },
        ),
        msg(5, 'daisy', at(-5), 'The sizing analysis was updated last. {@maria} can you confirm?'),
      ]),
      conv(
        'PFS-1-T-1',
        1,
        'n2',
        [
          msg(1, 'maria', at(-10), 'Does the relief valve setting include the 5% margin?', {
            type: 'question',
            priority: 'medium',
            resolverIds: ['johnie'],
          }),
          msg(2, 'johnie', at(-9), 'Yes, the margin is already included in the 310 psi setting.', {
            type: 'decision',
          }),
        ],
        'approved',
      ),
    ],
    'rev-81/t2': [
      conv(
        'PFS-1-T-2',
        1,
        'n8',
        [
          msg(
            1,
            'keiko',
            at(-9, -5),
            'Add a timeout to the repressurization state so a stuck valve can’t hold the sequence indefinitely.',
            { priority: 'high', resolverIds: ['daisy'] },
          ),
          msg(2, 'daisy', at(-8), 'Added a 12 second timeout with a transition to **safe hold**.', {
            type: 'decision',
          }),
        ],
        'approved',
      ),
    ],
    'rev-82/t1': [
      conv('LLA-1-T-1', 2, 'n1', [
        msg(
          2,
          'maria',
          at(-2),
          '{@john} Both strings read the same star tracker here. If it fails during descent, we lose attitude on the primary and the backup at once. Is that intended?',
          {
            type: 'question',
            priority: 'medium',
            resolverIds: ['john'],
            related: ['LLA-1-T-3-C-2'],
          },
        ),
        msg(
          3,
          'john',
          at(-1, -4),
          '{@maria} Not intended. The second tracker is in the parts list, but it was never connected in this view. I’ll add the cross-strap.',
        ),
        msg(
          4,
          'maria',
          at(-1, -2),
          '{@john} Thanks. Please also show which tracker each computer uses by default, so the switchover is easy to follow.',
        ),
      ]),
      conv('LLA-1-T-1', 7, 'n4', [
        msg(
          7,
          'daisy',
          at(-1, 1),
          'Is the watchdog timeout long enough to cover the worst-case boot time after a switchover?',
          { type: 'question', priority: 'high', resolverIds: ['keiko'] },
        ),
      ]),
      conv('LLA-1-T-1', 8, 'n9', [
        msg(
          8,
          'keiko',
          at(0, -5),
          '{@maria} The failover sequence takes 180 ms in the model, but the requirement allows 150 ms. We need to decide whether to change the design or the requirement.',
          { type: 'question', priority: 'high', resolverIds: ['maria'] },
        ),
        msg(
          9,
          'john',
          at(0, -3),
          'Removing the second self-test saves about 40 ms, and the health monitor already covers it.',
        ),
      ]),
      conv('LLA-1-T-1', 10, 'n1', [
        msg(
          10,
          'aaron',
          at(0, -2),
          'Label the tracker outputs with units so the interface is clear.',
          {
            priority: 'low',
          },
        ),
      ]),
      conv(
        'LLA-1-T-1',
        5,
        'n13',
        [
          msg(
            5,
            'maria',
            at(-3),
            'Should telemetry keep running on the backup during a switchover?',
            {
              type: 'question',
              priority: 'medium',
              resolverIds: ['john'],
            },
          ),
          msg(
            6,
            'john',
            at(-2, -6),
            'Yes. Telemetry stays on both strings until the switch completes.',
            {
              type: 'decision',
            },
          ),
        ],
        'pending',
      ),
    ],
    'rev-82/t2': [
      conv('LLA-1-T-2', 1, 'n6', [
        msg(
          1,
          'maria',
          at(-2, -3),
          '{@john} The landing radar draws more during terminal descent than its allocation allows. Can we lower the pulse rate?',
          { type: 'question', priority: 'medium', resolverIds: ['john'] },
        ),
      ]),
    ],
    'rev-82/t3': [
      conv('LLA-1-T-3', 2, 'n3', [
        msg(
          2,
          'john',
          at(-1, -2),
          '{@maria} The thrust command message is listed at 50 Hz here but 25 Hz in the propulsion controller spec. One of them needs to change before CDR.',
          { type: 'question', priority: 'high', resolverIds: ['maria'] },
        ),
      ]),
    ],
  };
}
