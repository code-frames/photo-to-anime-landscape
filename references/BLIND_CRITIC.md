# The blind critic

Use this when the first result is not good enough and you can't say why. A fresh agent looks only at the pictures. It has not seen the code or the chat, so it has no reason to defend the work.

The quick check in [CRITIC.md](CRITIC.md) runs by itself. The blind critic runs only when the person asks for it.

## The short way

> Run the blind critic on my last render.

## The full prompt

Works in any Claude Code chat. Attach your photo if Claude no longer has it.

```text
Run a blind critic on my last render.

1. Save two 512 x 512 crops of the render at full size: one of the ground close to the camera, one of the main subject.
2. Start a fresh agent. Give it only my photo, the render and the two crops. Do not show it the code or our chat.
3. Give it this job:

"You are a strict anime background art director. Compare the render and its crops with the photo. Ignore tiny details. List exactly 5 clear problems that make it look like computer graphics, or that lose the mood of the photo. Look for:
- things that are not in the photo, such as extra clouds, poles or props
- plain 3D shapes: smooth cylinders, ruler-straight edges, copies of the same house
- the wrong light or sky
- fake leaves or water: blobs, dots, everything the same size
- a weak split between front, middle and back, or surfaces with no wear
- things that float: posts, trunks or walls that do not touch the ground
Do not praise it. Give 5 numbered problems, each with a fix."

4. Show me the 5 problems. Fix all of them in one go, render again, and put before and after side by side. Then stop.
```

## Then add your own notes

The critic finds the big things. You may still see others, or new ones that came in with the fixes. Name one at a time:

```text
Where: the red gates.
What is wrong: the posts float above the ground.
What I want: every post stands in the soil.
Fix only this. Keep everything else the same.
```

"Make it better" makes Claude guess. Where, what is wrong and what you want does not.

## Rules for Claude

- The agent gets pictures only. Tell it to open nothing else.
- One critic run, one fix pass, then stop and show the result. Run it a second time only if the person asks. Never loop.
- Its report is advice. Skip a point that would break something the person already approved, and say so.
- Each round fixes a limited number of things. Say what is still open.
- Tell the person what it costs. Measured on four scenes: about 80,000 tokens and 14 to 18 seconds for one critic run. The fixes cost extra.
