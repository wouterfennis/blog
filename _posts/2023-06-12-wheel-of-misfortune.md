---
layout: post
title: "Wheel of Misfortune: a team exercise for production incidents"
description: "Prepare your DevOps team for production incidents with the Wheel of Misfortune — a Scrum exercise for disaster scenario planning and brainstorming."
date: 2023-06-12
last_modified_at: 2026-10-12
categories: [Scrum]
image: /assets/images/2023/06/Wheel_of_Fortune_logo-3.jpg
tags: [brainstorming, devops, facilitation, incidents, operations, sre, team exercise, wheel of misfortune]
faq:
  - question: "What is the Wheel of Misfortune?"
    answer: "It is a team exercise in which scenarios you would rather not encounter in production are put on a wheel. The team spins it and works out what steps they would take to mitigate or recover from the randomly picked incident."
  - question: "How do you prepare a Wheel of Misfortune session?"
    answer: "Collect scenarios in a brainstorm with post-its on a whiteboard, group similar cards and let everyone dot vote on the categories to handle first. Then add the scenarios to a wheel, for example with Wheel of Names, and keep them generic enough that they can't be traced to your project or customer."
---

Getting software to production is one thing, maintaining it however is a whole other ball game. In your local development environment everything is always running smoothly, network issues? Shortage on storage? Slow performance? Those issues often arise when your application is running on a server somewhere with actual production load and data. As developers we cannot be ignorant anymore and leave it to a system engineer to keep the system running for us. That ship has long since sailed, we have to reinvent our way of working to develop new software and think ahead about the challenges of running it.

Nobody likes to be called in the middle of the night to be confronted with a failing system without a clear symptom of what is going on. So why wait until problems arise before you tackle them? There is often only so much that can go wrong, and if you already have a mitigation plan ready you'll be back in your bed in no time.

![Wheel of Misfortune logo, a parody of the Wheel of Fortune game show logo]({{ '/assets/images/2023/06/Wheel_of_Fortune_logo-3.jpg' | relative_url }})

A tool I've been using to help teams think openly about this is the Wheel of Misfortune. It contains all the scenarios you would rather not encounter on a Friday afternoon. The team spins the wheel and one of the scenarios will be picked at random, the team will then sit together and determine what steps they would do to mitigate. This may sound easier than it is. Because there are often more variables involved once you start brainstorming about a specific scenario.

## Key takeaways

- The Wheel of Misfortune is a team exercise: a random production incident is drawn and the team works out what to do.
- The session has four phases: collect scenarios, spin the wheel, reflect on the reactions and follow up.
- Keep scenarios generic enough that they can't be traced to the project or customer when you use an online wheel tool.
- One session reveals gaps in knowledge, tooling and dependencies, which makes good input for your next retrospective.

## Phase 1: collecting scenarios

A wheel is just an empty wheel without any unfortunate scenarios. So to have a successful session we first have to collect situations that are fitting to the specific application or context the team works in. A way to approach this is to organize a brainstorm session with post-its and a blank whiteboard. Split the team up into groups of two and tell everyone to think about everything that can go wrong. Nothing is too crazy, there is always some truth behind every problem written down.

Once the stream of new post-its starts to dry up it's time to organize the board, group the cards that are about the same kind of problems. In the order of 'networking', 'data corruption', 'unavailable colleagues' etc.

Using dot votes, each team member can now mark a limited number of categories to be handled first.

If everything has gone right you should now have a few categories to start future discussions about. These scenarios are apparently the first things that the team thought about, maybe the lack of confidence or knowledge about a problem led to these being written down. Very valuable information indeed!

## Phase 2: spin the Wheel of Misfortune

At this stage we can add our scenarios to a spinning wheel. For the creative and handy ones out there, you might build something real that can be brought on site. But these days there are plenty of free online tools to use. For example [Wheel of Names](https://wheelofnames.com/).

> **Warning:** Be aware what text you copy and paste to the internet. Keep the scenarios generic enough so that they can't be traced to the project or customer. Can you imagine the scandal?

Now you can spin the wheel!

![Animated Wheel of Misfortune spinning to pick a random production incident scenario]({{ '/assets/images/2023/06/spin-the-wheel.webp' | relative_url }})

> "Yelp. Database outage! OK what now?"

As a facilitator you can divide the team into groups of two and assign each a random incident. This way you can really simulate an unexpected situation. Each group tries to come up with a plan of action. You can provide a few questions to help investigate the problem from multiple angles:

- Is the problem clear enough?
  - What needs to be investigated before continuing?
- What do you want to achieve? (Recover or an alternative)
- What influence do we have?
- Who do we need to help solve this?
- How do we reach the solution? In steps
- How do we streamline the solving process?
  - What needs to be documented?
  - What needs to be automated?
- Can we prevent this? How?

All of this brainstorming can result in manuals, flow charts, requirements for monitoring, important contacts etc… Whatever can help the team, each hour spent on pre-solving these issues is a lot less stress and frustration when getting production back on track.

## Phase 3: reactions

> "How am I ever going to solve this?!"

Colleagues I've tried this with were a bit skeptical at first. Putting jokes or far-fetched scenarios on the post-its during phase 1. But once confronted with those same cards during their turn with the wheel. Their faces switched to something more serious: and quickly they will start scribbling notes. That is exactly the sweet spot that you want to reach. A safe and constructive brainstorm session but with a slight touch of panic to keep it interesting.

After just one session team members will often realise the following:

- "I need to understand this part of the system better."
- "I don't have the proper tools yet to fix this effectively. I've got new ideas for the coming weeks to work on."
- "I can't fix this on my own. I'm depending on team/person X."
- "Who was on watch duty again?"

All of these realizations are the perfect starting point for new discussions and follow up meetings, or a fresh take on your next retrospective such as the [Pizzaria Retrospettiva](/2023/03/12/retrospective-idea-pizzaria-retrospettiva/).

## Phase 4: follow up

Although one session can be helpful to realize what to do. It doesn't mean that those mitigations will actually work. You will have to try them out, fine-tune them and share the knowledge in your team. The goal should be that every team member is able to fix or assist in production issues. The Wheel of Misfortune can also be used as a training tool to try out certain mitigations under pressure. Problems of the past can also be put on the wheel to see if the team is actually able to verify whether the post-mortem at the time was fruitful.

## Conclusion

Once you reach a pre-production stage with your project or need a fresh look at the incidents that overwhelm your team. The Wheel of Misfortune can really break the ice in a comical way in your team.

## References

- [Wheel of Names](https://wheelofnames.com/)
