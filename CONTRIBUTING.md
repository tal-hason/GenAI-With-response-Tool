# Contributing to GenAI POC

Thank you for your interest in contributing to this project! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone <your-fork-url>`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit your changes: `git commit -m "Add feature: description"`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Open a Pull Request

## Code Style

- Use TypeScript for all new code
- Follow existing code style and formatting
- Use meaningful variable and function names
- Add JSDoc comments for public functions
- Keep functions focused and small

## Testing

Before submitting a PR:

1. Test backend changes:
   ```bash
   cd backend
   npm run build
   npm start
   ```

2. Test frontend changes:
   ```bash
   cd frontend
   npm run build
   npm run dev
   ```

3. Test the complete flow end-to-end

## Pull Request Process

1. Update README.md if needed
2. Update CHANGELOG.md with your changes
3. Ensure all tests pass
4. Request review from maintainers

## Reporting Issues

When reporting issues, please include:

- Description of the issue
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (Node version, OS, etc.)
- Error messages or logs

## Questions?

Feel free to open an issue for questions or discussions.

