source "https://rubygems.org"

gem "jekyll", "~> 4.3"
gem "minima", "~> 2.5"

# Removed from Ruby's default gems in 3.4+, but still required by Liquid 4 / Jekyll 4.
gem "bigdecimal"
gem "csv"
gem "base64"
gem "logger"

group :jekyll_plugins do
  gem "jekyll-feed", "~> 0.12"
  gem "jekyll-seo-tag"
  gem "jekyll-sitemap"
end

# Windows / JRuby dependencies
platforms :mingw, :x64_mingw, :mswin, :jruby do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end

gem "http_parser.rb", "~> 0.6.0", :platforms => [:jruby]

# Plugin tests (test/*_test.rb, run with `npm run test:ruby`) and their coverage for SonarQube Cloud.
# Not needed to build the site.
group :test do
  gem "minitest", "~> 5.25"
  gem "simplecov", "~> 1.3", require: false
end
