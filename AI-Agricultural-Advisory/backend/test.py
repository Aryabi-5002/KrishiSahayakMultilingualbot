from web_scrapper.fetcher import fetch_url
from web_scrapper.html_parser import extract_html_content

url = "https://icar.gov.in/"

# Download webpage
html = fetch_url(url)

if html:
    print("Website fetched successfully!")

    # Extract content
    result = extract_html_content(html, url)

    print("Title:", result["title"])
    print("Extracted content:")
    print(result["content"][:1000])

else:
    print("Website fetching failed!")