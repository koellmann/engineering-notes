# Giving an old iPhone a job on my desk

*Minimark · Build note · 16 December 2026*

I have a little guy named Minimark who lives in my Discord messages. I wanted to give him a spot on my desk.

I had an old iPhone 5s running iOS 12.1.3. I’d just jailbroken it, and I was looking at what I could get it to do. It had a microphone, Wi-Fi and a screen about the right size for a face. My PC was already running the [team of AI agents](../ai-stack/) I wanted to ask him about.

The part I was curious about was how much of the job I could give the phone. Could it sit there all day listening for its name and leave my PC alone until I had a question?

For version one, I started with a smaller piece of that. I wanted to keep working in whatever window I had open, ask “Who’s working right now?” and hear the answer through my PC speakers.

## What I wanted to do with a jailbroken phone

I wanted to give Minimark the whole screen. I was curious whether I could leave a little program running in the background and use the volume buttons to stop him mid-sentence.

I started in Safari. A web page was enough to pair the phone with the PC and put my daily brief on the desk. When I tapped Start voice, the page said it was starting the voice service. Then I was looking at the Start voice button again.

I couldn’t tell from that whether the phone had opened the microphone, whether the PC had received anything or whether the model had started. I also wanted to be able to lock the phone. That gave me a reason to move the microphone into a native app and keep the web page for the brief.

The jailbreak got me interested in putting the phone back to work. The first conversation used an ordinary signed app. Everything I needed for that call was available through the microphone permission and audio tools that came with iOS.

## Building my own iPhone app on Windows

I could use a modern compiler on my PC. What mattered to the 5s was which version of iOS the finished app expected to find.

I wrote the app in Objective-C. A Python script on Windows hands the source to Ubuntu through Windows Subsystem for Linux. There, Clang 19 compiles it for the phone’s ARM64 processor and the LLVM linker connects it to the iOS frameworks. I used the iOS 12.4 software development kit. If I’d made 12.4 the minimum version as well, I’d have built an app my own phone couldn’t install. I set the minimum to 12.0.

Back on Windows, the script bundles the program, icons, microphone permission text and a copy of my PC’s public certificate into an IPA, the file I install with Sideloadly. The certificate lets the app check which computer it’s talking to before sending audio. The app pairs separately from Safari and gets access to voice only.

## What the phone’s CPU does

By the time the phone decides I’m talking, I’ve already started the first word.

The 5s takes audio from the microphone, converts it to 16,000 samples a second and measures how loud each piece is relative to the room. A single loud piece isn’t enough. The app waits for two in a row. To keep the start of my question, it holds the last four pieces in memory and sends them together when it hears me.

It sends mono audio to the PC over my local network. After roughly seven tenths of a second of quiet, it tells the PC I’ve finished. That pause is a compromise. A shorter one makes the answer feel quicker until I stop halfway through a sentence to think.

The PC runs [LFM3-Audio-2B](https://huggingface.co/LiquidAI/LFM3-Audio-2B) on six CPU threads. I wanted to leave the graphics card available for the other work I do on that machine. The voice service also pauses when my gaming or streaming mode is on.

The speakers and the microphone are on different devices in the same room. When the phone finishes sending my question, it stops accepting another one until the PC finishes playing the answer. That also means I can’t interrupt a long answer by talking over it. I have a practical reason to keep Minimark’s replies short.

## Did he actually check?

“Who’s working right now?” gave me a way to check both ends of the conversation. I could hear the answer through the speakers and compare it with the live team board in Paperclip.

There was one catch. If nobody was working, a lucky guess would sound exactly right. So I also looked for the step where Minimark asks the board for the active jobs.

While I was wiring that up, I sent computer-generated speech into the voice service on the PC. On one run, Minimark told me he’d check and stopped there. I’d asked the model to produce speech on its first response. I changed that so it could ask for the team data first.

When I asked the question on the 5s, I heard the right answer through my PC speakers. The PC log showed the team lookup between the end of my question and the microphone becoming ready again. That was the first conversation I could verify all the way through.

## Where “Hey Minimark” gets heard

I still had to reach for the phone to start a voice session. I wanted to start voice once, lock the phone and leave it there. That raised a question I hadn’t had to answer when I was tapping a button. How much of a conversation in the room should leave the phone?

![With PC wake detection, detected speech crosses Wi-Fi before the name is checked. In the phone prototype the name is checked first, so unmatched speech stays on the phone.](figures/wake.svg)

In the PC version, the phone checks for sound loud enough to count as speech. It sends that speech to the PC, where a small [sherpa-onnx keyword detector](https://k2-fsa.github.io/sherpa/onnx/kws/pretrained_models/index.html) checks for “Hey Minimark.” Keeping the voice model quiet still leaves the PC receiving speech from the room.

For the next build I wrote a small wake detector for the 5s itself. I’ve compiled it, and I still need to try it in the room. I only need it to recognize two words in my voice. That gave me a much smaller problem to work on than understanding everything I say.

I teach it by saying “Hey Minimark” three times. The phone divides each example into 20-millisecond pieces and measures the sound in 16 frequency bands. It saves those patterns on the phone. If I stretch out the “Hey” one time and rush through “Minimark” the next, the same sounds land in different places. A technique called dynamic time warping lets the app line up the parts that sound alike.

The phone compares the start of what it heard with all three examples. If at least two match, it connects to the PC and sends the whole question. Otherwise it drops the audio. In this mode the phone can sit between conversations without keeping a voice connection open.

There’s a cost to doing it this way. My prototype waits until I finish the question before it checks the name. The PC could have spent some of that time getting ready to answer. I want to find out how much I notice that wait in a real conversation.

For 15 seconds after an answer, I can ask a follow-up without saying the name again. **During those 15 seconds, other speech in the room can go through too.** Recognizing a phrase doesn’t establish who said it.

## What I want to see when I look over

I wanted the little guy on the desk to feel like company. I also wanted to know what happened after I spoke. Both came back to that Start voice button.

In the new build, Minimark looks around while he waits. When I talk, the bars beside his face move with the microphone level. His eyes look up while he thinks. His mouth moves with the level of the answer coming from the PC. Tap his face and he leans toward your finger and winks.

Those movements tell me how far my question got. If the bars are still moving after I finish talking, the phone is waiting for quiet. When he looks up, the phone has finished listening. In the new build that’s when it checks for his name.

I’ve heard the first app answer a real question. The animated face is in the same prototype as the wake detector. I still need to find out how often the 5s misses my voice, how often a TV wakes it, and whether it keeps listening through a long stretch with the screen locked. [iOS allows an active recording session to continue under lock](https://developer.apple.com/documentation/AVFAudio/AVAudioSession/Category-swift.struct/record). If the app closes or the audio session is interrupted, I still have to start it again.

The question I want to ask from the couch is, “Hey Minimark, can we keep watching The Simpsons?” That one has the same problem as the team board. Kodi has to know which episode I watched, where I stopped and whether the source I use can play it. I haven’t verified that history on my projector yet.

For that one I’ll know it worked when I see the next scene.

[Running an assistant and a team from one PC](../ai-stack/) · [All build notes](../)
