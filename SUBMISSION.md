# Log Secret Redactor Submission

This program redacts API tokens, email addresses, and card sequences from log text. It processes files from `/input` into `/output`, or reads stdin and writes stdout when `/input` is absent.

It applies precompiled regular expressions in the specified order, with inexpensive character guards before token and email matching. It uses only the Node.js standard library.

The local test suite covers both entry points, including the official sample, edge cases, and a generated 200,000-line input. The tests pass.
