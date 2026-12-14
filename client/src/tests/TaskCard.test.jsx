import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import TaskCard from '../components/TaskCard';

describe('TaskCard Component', () => {
  const sampleTodo = {
    _id: '123',
    title: 'Deploy to EC2',
    description: 'Configure Docker Compose and Nginx',
    priority: 'High',
    status: 'Todo',
    dueDate: '2026-12-20T00:00:00.000Z',
  };

  it('renders task details and fires edit/delete/complete handlers', () => {
    const onToggleComplete = vi.fn();
    const onStatusChange = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <TaskCard
        todo={sampleTodo}
        onToggleComplete={onToggleComplete}
        onStatusChange={onStatusChange}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Deploy to EC2')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /complete deploy to ec2/i }));
    expect(onToggleComplete).toHaveBeenCalledWith(sampleTodo);

    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(sampleTodo);

    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith('123');
  });
});
