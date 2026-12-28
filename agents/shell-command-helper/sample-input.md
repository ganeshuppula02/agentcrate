my laptop is almost full and i need to free up about 20 GB before an update tonight. ubuntu. someone on a forum gave me this to get rid of log files older than 30 days, is it ok to just paste it in?

```
find ~/projects -delete -name "*.log" -mtime +30
```

~/projects has all my uni work in it as well as the logs, i don't have a backup of it. I ran this to see whats big if it helps:

```
$ du -sh ~/* | sort -h
180M    /home/kemi/Documents
2.4G    /home/kemi/Pictures
6.1G    /home/kemi/projects
31G     /home/kemi/Downloads

$ du -ch ~/projects/*/logs | tail -4
1.2G    /home/kemi/projects/scraper/logs
850M    /home/kemi/projects/robot arm/logs
350M    /home/kemi/projects/thesis/logs
2.4G    total
```
