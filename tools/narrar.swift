// Renders each line with a macOS voice: swift narrar.swift jobs.json outdir
// jobs.json = [{"h": "...", "t": "text", "voz": "sandra"|"nando", "vel": 0.5}]
import AVFoundation
let VOICES = ["sandra": "com.apple.ttsbundle.gryphon-neural_Sandra_pt-BR_premium", "nando": "com.apple.siri.natural.Nando"]
struct Job: Decodable { let h: String; let t: String; let voz: String; let vel: Float }
let args = CommandLine.arguments
let jobs = try! JSONDecoder().decode([Job].self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
let outDir = args[2]
let syn = AVSpeechSynthesizer()
var i = 0
func next() {
  if i >= jobs.count { exit(0) }
  let j = jobs[i]; i += 1
  guard let voice = AVSpeechSynthesisVoice(identifier: VOICES[j.voz] ?? "") else { FileHandle.standardError.write("voz ausente: \(j.voz)\n".data(using: .utf8)!); exit(2) }
  let u = AVSpeechUtterance(string: j.t); u.voice = voice; u.rate = j.vel
  let path = "\(outDir)/\(j.h).caf"
  var file: AVAudioFile? = nil; var finished = false
  syn.write(u) { buf in
    guard !finished, let pcm = buf as? AVAudioPCMBuffer else { return }
    if pcm.frameLength == 0 { finished = true; file = nil; DispatchQueue.main.async { next() }; return }
    if file == nil { file = try? AVAudioFile(forWriting: URL(fileURLWithPath: path), settings: pcm.format.settings, commonFormat: pcm.format.commonFormat, interleaved: pcm.format.isInterleaved) }
    try? file?.write(from: pcm)
  }
}
next()
RunLoop.main.run()
