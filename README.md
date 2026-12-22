# Ethical Hacking and Penetration Testing

**Security Evidence Lab · 23SU06MJF1**  
Dr. C Rajesh Babu, Associate Professor, Woxsen University

[Open the interactive lab](https://ethical-hacking-visualizer.hrbchand.workers.dev/) · [View the lecture slides](slides/README.md)

A placement notice says Room 308. What can the records tell us about its journey to the student? Follow the same case through four units, 24 lessons and 60 scenarios.

## [Unit I · Network foundations](https://ethical-hacking-visualizer.hrbchand.workers.dev/#permission)

| Lesson | Question to investigate |
| --- | --- |
| [01 · Permission & scope](https://ethical-hacking-visualizer.hrbchand.workers.dev/#permission) | May we review this placement log? |
| [02 · Networks & TCP/IP](https://ethical-hacking-visualizer.hrbchand.workers.dev/#layers) | What changes as a message travels? |
| [03 · TCP & acknowledgements](https://ethical-hacking-visualizer.hrbchand.workers.dev/#ack) | What does the acknowledgement prove? |
| [04 · IPv4 & subnetting](https://ethical-hacking-visualizer.hrbchand.workers.dev/#subnet) | Is the portal on our local subnet? |
| [05 · Routing decisions](https://ethical-hacking-visualizer.hrbchand.workers.dev/#routes) | Which route will the campus router choose? |
| [06 · IPv6 addresses](https://ethical-hacking-visualizer.hrbchand.workers.dev/#ipv6) | Do these IPv6 spellings represent the same address? |

## [Unit II · Vulnerability assessment](https://ethical-hacking-visualizer.hrbchand.workers.dev/#source-trail)

| Lesson | Question to investigate |
| --- | --- |
| [07 · Information gathering](https://ethical-hacking-visualizer.hrbchand.workers.dev/#source-trail) | Do two matching messages count as two sources? |
| [08 · Asset ownership](https://ethical-hacking-visualizer.hrbchand.workers.dev/#asset-identity) | Which portal is covered by the permission? |
| [09 · Nmap observations](https://ethical-hacking-visualizer.hrbchand.workers.dev/#service-states) | What can a saved service report establish? |
| [10 · Nessus findings](https://ethical-hacking-visualizer.hrbchand.workers.dev/#finding-weight) | Does high severity decide what gets fixed first? |
| [11 · System hacking evidence](https://ethical-hacking-visualizer.hrbchand.workers.dev/#host-change) | Does the host record agree with Ticket 41? |
| [12 · Remediation and retest](https://ethical-hacking-visualizer.hrbchand.workers.dev/#retest) | Can the Office close display finding D3? |

## [Unit III · Cryptography & trust](https://ethical-hacking-visualizer.hrbchand.workers.dev/#visibility)

| Lesson | Question to investigate |
| --- | --- |
| [13 · Confidentiality](https://ethical-hacking-visualizer.hrbchand.workers.dev/#visibility) | Who can read the room number in transit? |
| [14 · Encryption & XOR](https://ethical-hacking-visualizer.hrbchand.workers.dev/#counter) | How does one byte change and then return? |
| [15 · Hash & integrity](https://ethical-hacking-visualizer.hrbchand.workers.dev/#digest) | Can two similar notices have different digests? |
| [16 · Authenticated encryption](https://ethical-hacking-visualizer.hrbchand.workers.dev/#sealed) | When may the portal release plaintext? |
| [17 · Digital signatures](https://ethical-hacking-visualizer.hrbchand.workers.dev/#signed) | Does a valid signature identify the Office? |
| [18 · Replay & freshness](https://ethical-hacking-visualizer.hrbchand.workers.dev/#freshness) | Should a genuine notice be accepted twice? |

## [Unit IV · Web & incident response](https://ethical-hacking-visualizer.hrbchand.workers.dev/#wireshark)

| Lesson | Question to investigate |
| --- | --- |
| [19 · Wireshark trace](https://ethical-hacking-visualizer.hrbchand.workers.dev/#wireshark) | Which byte is the portal still waiting for? |
| [20 · Burp Suite history](https://ethical-hacking-visualizer.hrbchand.workers.dev/#burp-history) | Where did the displayed room number come from? |
| [21 · Metasploit evidence](https://ethical-hacking-visualizer.hrbchand.workers.dev/#validation) | Did the approved exercise trigger this alert? |
| [22 · DoS and capacity](https://ethical-hacking-visualizer.hrbchand.workers.dev/#availability) | How many requests can the portal finish in one tick? |
| [23 · Web authorisation](https://ethical-hacking-visualizer.hrbchand.workers.dev/#web-access) | May this signed-in student read the notice? |
| [24 · Kali Linux automation](https://ethical-hacking-visualizer.hrbchand.workers.dev/#kali-automation) | Are three log rows really three separate events? |

## How to use the lab

Open **Start here** for the situation and its key terms. The second tab holds the interactive scenarios. The third compares their evidence. Finish with the [Case conference](https://ethical-hacking-visualizer.hrbchand.workers.dev/#kali-automation/4/1/1) in Lesson 24. Choose **Play**. When the lab pauses, predict what happens next. Press **Step** to reveal one event. Select **Keep step** and change the scenario to compare the same moment in two cases. Open **Evidence** to separate what you observed from what remains uncertain. Press **P** for presentation view.

The lab uses synthetic records. Product views illustrate saved examples and never run tools against external systems. The browser can verify the classroom examples in lessons 15–17 locally. Quick check sends the case identifier and selected choice to the course feedback service. No sign-in is required.
