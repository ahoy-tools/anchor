# AGENTS.md - Agent Context Recovery Protocol

## Every Session

Read these in order:
1. `current-task.md` — Where you left off
2. `TECHNICAL.md` — Tech stack, architecture, setup
3. `RESOURCES.md` — Links, docs, examples

## Recovery Protocol

When resuming work:

1. **Read current-task.md carefully**
2. **Execute the "Next action" exactly**  
3. **Update current-task.md as you progress**
4. **Save state before context switches**

## State File Rules

Your `current-task.md` must always have:
- **RESUME HERE section at the top**
- **Specific next action** (not status update)
- **Essential context** (1-2 sentences)
- **Progress checklist** with remaining items
- **No ambiguous "complete" language**

## Why This Works

**Trial Results:** 4 trials tested different approaches to agent context recovery:

| Trial | Method | Recovery Rate | Notes |
|-------|--------|---------------|--------|
| 1 | Informal updates | 0% | Agents confused, rebuilt wrong features |
| 2 | Status-focused logs | 25% | Better but still missing critical context |
| 3 | Detailed documentation | 50% | Good context but no clear resumption point |
| 4 | **This protocol** | **100%** | Clear next action + essential context |

**Key insight:** Agents need to know WHERE TO RESUME, not just what's been done.

## Validation

Use Anchor to lint your state files:
```bash
anchor lint current-task.md
anchor lint --fix current-task.md  
anchor init  # Create this file + example state file
```

## Integration

### With Claude Code
Add to your project workspace:
```bash
anchor lint current-task.md
```

### With Cursor
Add as a custom command:
```bash
"anchor.lint": "anchor lint current-task.md"
```

### Generic Agents
Include in system prompt:
```
Before starting, run: anchor lint current-task.md
Follow the Next action exactly.
Update the state file as you progress.
```

---

*This protocol was validated through controlled trials and improved context recovery from 0% to 100%. Learn more at [github.com/ahoy-tools/anchor](https://github.com/ahoy-tools/anchor).*