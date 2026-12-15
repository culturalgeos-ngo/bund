# Empty stand-in for em-websocket so Jekyll installs without a C compiler.
# em-websocket is only used by `jekyll serve --livereload`; do not use that flag.
Gem::Specification.new do |s|
  s.name    = "em-websocket"
  s.version = "0.5.3"
  s.summary = "Local stub (no livereload)"
  s.authors = ["local"]
  s.files   = ["lib/em-websocket.rb"]
end
