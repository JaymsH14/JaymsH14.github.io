/** Plain-language explanations for each step of the simulated workflows. */
const examples = {
  "Call received": "The agent picks up and identifies what the caller needs. For example, “Can I get a table for four on Saturday?” becomes a reservation request, even after the venue has closed.",
  "Intent routing": "The agent selects the reservation workflow. A caller asking about a lost coat would need a different path, such as a message for staff.",
  "Calendar check": "The agent checks availability before offering a time. For example, it can offer 7:15 if that slot is open. If the calendar is unavailable, it can ask for a callback instead of promising a table.",
  Handoff: "Staff get the requests the agent couldn’t finish. For example, the callback queue could include a group asking for an accessible table on a fully booked night.",
  Intake: "First, put the details in a standard format. For example, a message that says “company dinner for 120” becomes a lead with a guest count that can be checked against venue rules.",
  Deduplication: "Check whether this request is already on file. If someone submits the same form twice, the system can attach both attempts to one lead instead of starting two follow-ups.",
  Extraction: "Pull the relevant facts out of the original message. For example, “next Friday for 45 people” gives the team a proposed date and a guest count to verify.",
  "Capacity check": "Compare the group size with the venue’s configured limit. For example, a group of 180 needs an alternative if the largest room holds 150.",
  "Missing information": "Ask for one detail that the team still needs. If the host leaves out the date, a short follow-up is more helpful than an offer that assumes availability.",
  "Human review": "Escalate requests that cross the review rule. For example, an event manager might need to confirm staffing and room setup for a 120-person dinner.",
  "Package recommendation": "Prepare an appropriate option for staff to verify. For example, a 45-person dinner may fit the standard package, which the team can confirm before quoting.",
  "CRM retry": "A temporary write failure leaves the lead intact. The workflow retries the record before asking staff to enter it manually.",
  "Staff queue": "Place the request where a staff member can finish it. For example, someone can record the guest count and requested date after the lead tracker comes back online.",
  "Lead tracker": "Save the request and its status so staff know what comes next. A request waiting for review is recorded as pending, so it stays visible without being treated as booked.",
  Question: "Start with the exact question. For example, “When do I need a group request?” should search the venue policies before the assistant writes an answer.",
  Retrieval: "Look for relevant passages in the selected handbook. The group-booking policy is useful evidence for a large dinner, while a service-hours passage answers a different question.",
  "Evidence gate": "Check whether the passages support one answer. If an archived size limit conflicts with the current policy, the selected rule determines whether to use the current source or ask staff.",
  Response: "Give an answer that points back to its evidence, or hand the question to a person. A parking question, for example, needs staff confirmation if the sample handbook never mentions parking.",
  "Queue ingress": "A queue gives every incoming request a place to wait and an ID. For example, an order can wait safely for a worker even while a downstream service is busy.",
  "Duplicate check": "Compare the event ID against work already seen. A client retry for the same order keeps its original ID, so a second shipment or record isn’t created.",
  Routing: "Send routine jobs to a worker and exceptions to a reviewer. For example, send a standard order to fulfillment but ask a manager about an unusually large one.",
  Dispatch: "Ask the next system to do its part. If it returns a temporary error, the worker can retry the same job while keeping the original ID.",
  Settlement: "Record what finished and leave unresolved work visible. For example, a team can recover the remaining orders when an integration is restored.",
  "00:00 · Incident": "Traffic and available capacity set the starting conditions. For example, 1,000 requests a minute overload a service that can handle only 800.",
  "02:00 · Health check": "Check what the service is actually handling. The gap between incoming requests and capacity shows how much demand the service is missing.",
  "02:00 · Response": "Apply the response you selected. Reserve capacity can serve more requests. An alert-only response tells staff about the incident while the service continues at its current capacity.",
  "Window end": "Count requests served and failed over the same time window. That makes it easier to compare the effect of your response with the baseline.",
};

export function explainStep(step, values) {
  if (step.stage.startsWith("Frame ")) {
    return `The sample detector is ${step.details.score}% sure it sees a person. Your alert threshold is ${values.threshold}%.`;
  }
  return examples[step.stage];
}
