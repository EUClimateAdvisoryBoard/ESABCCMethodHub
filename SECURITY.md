# Security policy

MethodHub is an internal tool of the Secretariat of the European Scientific
Advisory Board on Climate Change (unit CCE5, European Environment Agency).
The source code is public; the running service is not.

## Reporting a vulnerability

Please **do not open a public GitHub issue** for a security problem.
Report it privately through the repository's **Security** tab
("Report a vulnerability", GitHub private vulnerability reporting), or
contact the CCE5 maintainers through EEA channels. Include the affected URL or file, the steps to
reproduce, and the impact you expect. We aim to acknowledge reports within
five working days.

Never include live credentials, personal data or embargoed data in a
report.

## Scope and design

The security model, the list of routes reachable without sign-in, the
secrets the service uses and the known open items are documented in
[docs/infrastructure/security.md](docs/infrastructure/security.md).
