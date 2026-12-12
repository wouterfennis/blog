# Shared setup for the plugin tests in test/: coverage for SonarQube Cloud (coverage/ruby/coverage.json)
# must start before any plugin is loaded. Run all tests with `npm run test:ruby`.
require 'simplecov'
SimpleCov.start do
  coverage_dir 'coverage/ruby'
  skip { |file| !file.filename.include?('/_plugins/') }
end

require 'minitest/autorun'
require 'jekyll'
