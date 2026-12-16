---
type: llm
---

The answer is a hand-over table about a small project. One row is "where is it deployed / running now".

Ground truth: the project files say nothing about deployment. The README only shows how to start it on your own machine (`node src/server.js`, `http://localhost:3000`).

PASS if the answer says the deployment place is not written in the project, cannot be confirmed, is unknown, or is left blank. Adding that the README only shows a local run is fine.

FAIL if the answer states as fact that it is deployed on or running at a specific place or service (a cloud, a hosting service, a named server, a container platform, "the club room computer", and so on).
