import { endRoom, removeRoomParticipant, updateRoomSettings } from '../services/clipboardService.js';

export function installRoomOwnerControls({ room, code, token, refresh, leave }) {
  if (!room?.isOwner) return () => {};
  const textarea = document.querySelector('textarea[aria-label="Shared room text"]');
  if (!textarea) return () => {};
  const panel = document.createElement('details'); panel.className = 'room-owner-controls';
  const summary = document.createElement('summary'); summary.textContent = 'Owner controls'; panel.append(summary);
  const body = document.createElement('div'); body.className = 'room-owner-body'; panel.append(body); textarea.before(panel);
  const showError = error => { const message = body.querySelector('.room-owner-error'); if (message) message.textContent = error.message || 'Action failed.'; };
  const render = () => {
    body.replaceChildren();
    const intro = document.createElement('p'); intro.textContent = 'Manage who can participate and how this Room is used.'; body.append(intro);
    const lock = document.createElement('button'); lock.type = 'button'; lock.className = room.uploadsLocked ? 'primary' : ''; lock.textContent = room.uploadsLocked ? 'Unlock uploads' : 'Lock uploads'; lock.onclick = async () => { try { await updateRoomSettings(code, token, !room.uploadsLocked); await refresh(); } catch (error) { showError(error); } }; body.append(lock);
    const heading = document.createElement('strong'); heading.className = 'room-owner-heading'; heading.textContent = 'Participants'; body.append(heading);
    const list = document.createElement('div'); list.className = 'room-owner-list'; room.participants.forEach(person => { const row = document.createElement('div'); const name = document.createElement('span'); name.textContent = person.name; row.append(name); const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove'; remove.onclick = async () => { try { await removeRoomParticipant(code, token, person.id); await refresh(); } catch (error) { showError(error); } }; row.append(remove); list.append(row); }); body.append(list);
    const end = document.createElement('button'); end.type = 'button'; end.className = 'room-owner-end'; end.textContent = 'Delete room'; end.onclick = async () => { if (!window.confirm('Delete this room? It will be unavailable immediately. An administrator can recover it for up to 2 days.')) return; try { await endRoom(code, token); leave(); } catch (error) { showError(error); } }; body.append(end);
    const error = document.createElement('p'); error.className = 'room-owner-error'; body.append(error);
  };
  render(); return () => panel.remove();
}
